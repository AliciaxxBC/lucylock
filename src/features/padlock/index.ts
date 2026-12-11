import { appendAudit, verifyAuditChain } from "../../core/auditLog.js";
import { LockRegistry } from "../../core/lockRegistry.js";
import { stableStringify } from "../../core/integrity.js";
import type { CreateLockInput, LockRecord, LucyState, MemberNumber, PendingHandoff, SavedItemSnapshot } from "../../core/types.js";

export type PersistState = (state: LucyState) => void | Promise<void>;
export type TrustedChange = () => void | Promise<void>;

/** Application service for the padlock feature; UI and BC hooks call this instead of editing data. */
export class PadlockFeature {
  private state: LucyState;
  private trustedState: LucyState;
  private readonly registry: LockRegistry;

  constructor(initial: LucyState, private readonly persist: PersistState, private readonly onTrustedChange: TrustedChange = () => undefined) {
    this.state = structuredClone(initial);
    this.trustedState = structuredClone(initial);
    this.registry = new LockRegistry(initial.locks);
  }

  getState(): LucyState {
    return structuredClone({ ...this.state, locks: this.registry.list() });
  }

  listLocks() { return this.registry.list(); }
  getLock(id: string) { return this.registry.get(id); }

  async createDraft(input: CreateLockInput, now = Date.now()) {
    const before = this.getState();
    const record = this.registry.createDraft(input, now);
    await this.commit({ kind: "lock_drafted", actor: input.appliedBy, target: input.wearerMemberNumber, lockId: record.id, detail: `${record.itemGroup}: ${record.itemName}` }, now, before);
    return record;
  }


  async updateDraftSnapshot(id: string, actor: MemberNumber, snapshot: SavedItemSnapshot, now = Date.now()) {
    const before = this.getState();
    const record = this.registry.updateDraftSnapshot(id, actor, snapshot, now);
    await this.commit({ kind: "lock_drafted", actor, target: record.wearerMemberNumber, lockId: id, detail: "Verified post-lock item snapshot saved." }, now, before);
    return record;
  }

  async discardDraft(id: string, actor: MemberNumber, now = Date.now()): Promise<void> {
    const before = this.getState();
    this.registry.discardDraft(id, actor);
    await this.commit({ kind: "lock_draft_discarded", actor, lockId: id, detail: "Unapplied lock draft discarded." }, now, before);
  }

  async recordTamper(id: string, detail: string, repaired: boolean, now = Date.now()): Promise<void> {
    const record = this.registry.get(id);
    if (!record) return;
    await this.commit({ kind: repaired ? "tamper_repair" : "tamper_detected", actor: null, target: record.wearerMemberNumber, lockId: id, detail }, now);
  }

  async activate(id: string, actor: MemberNumber, now = Date.now()) {
    const before = this.getState();
    const record = this.registry.activate(id, actor, now);
    await this.commit({ kind: "lock_activated", actor, target: record.wearerMemberNumber, lockId: id }, now, before);
    return record;
  }

  async proposeHandoff(id: string, actor: MemberNumber, target: MemberNumber, now = Date.now(), ttlMs?: number): Promise<PendingHandoff> {
    const before = this.getState();
    const pending = this.registry.proposeHandoff(id, actor, target, now, ttlMs);
    await this.commit({ kind: "handoff_proposed", actor, target, lockId: id, detail: `Handoff invitation expires at ${pending.expiresAt}.` }, now, before);
    return pending;
  }

  async acceptHandoff(id: string, actor: MemberNumber, handoffId: string, now = Date.now()) {
    const before = this.getState();
    const record = this.registry.acceptHandoff(id, actor, handoffId, now);
    await this.commit({ kind: "handoff_accepted", actor, target: record.wearerMemberNumber, lockId: id }, now, before);
    return record;
  }

  async cancelHandoff(id: string, actor: MemberNumber, now = Date.now()) {
    const before = this.getState();
    const record = this.registry.cancelHandoff(id, actor, now);
    await this.commit({ kind: "handoff_cancelled", actor, lockId: id }, now, before);
    return record;
  }

  async setManager(id: string, actor: MemberNumber, manager: MemberNumber, enabled: boolean, now = Date.now()) {
    const before = this.getState();
    const record = this.registry.setManager(id, actor, manager, enabled, now);
    await this.commit({ kind: enabled ? "manager_added" : "manager_removed", actor, target: manager, lockId: id }, now, before);
    return record;
  }

  async release(id: string, actor: MemberNumber, now = Date.now()) {
    const before = this.getState();
    const record = this.registry.release(id, actor, now);
    await this.commit({ kind: "lock_released", actor, target: record.wearerMemberNumber, lockId: id }, now, before);
    return record;
  }


  async releaseForSafeword(id: string, now = Date.now()): Promise<{ record: LockRecord; persisted: boolean }> {
    // The official BC safeword is a hard safety boundary: once BC has released
    // the item, a storage failure must never roll the in-memory lock back and
    // make the watchdog put it on again during this session.
    const record = this.registry.releaseForSafeword(id, now);
    const withLocks = { ...this.state, locks: this.registry.list() };
    try {
      this.state = await appendAudit(withLocks, {
        kind: "safeword_release", actor: record.wearerMemberNumber,
        target: record.wearerMemberNumber, lockId: id,
        detail: "Released by the official Bondage Club safeword."
      });
    } catch (error) {
      // Preserve the release even if hashing is unavailable; this is safer
      // than re-locking someone because audit generation failed.
      this.state = { ...withLocks, revision: withLocks.revision + 1 };
      console.error("[Lucy Lock] Safeword release could not be added to the audit chain.", error);
    }
    this.trustedState = this.getState();
    let persisted = true;
    try { await this.persist(this.getState()); }
    catch (error) {
      persisted = false;
      console.error("[Lucy Lock] Safeword release is active for this session, but saving it failed.", error);
    }
    try { await this.onTrustedChange(); }
    catch (error) { console.warn("[Lucy Lock] Could not refresh the watchdog baseline after safeword release.", error); }
    return { record, persisted };
  }

  async recordDeniedUnlock(id: string, actor: MemberNumber, detail: string, now = Date.now()): Promise<void> {
    await this.commit({ kind: "unlock_denied", actor, lockId: id, detail }, now);
  }

  async restoreLastKnownGood(now = Date.now(), detectionDetail = "Persistent state differed from the trusted snapshot."): Promise<boolean> {
    const previousState = this.getState();
    const previousTrusted = structuredClone(this.trustedState);
    this.registry.restoreTrustedSnapshot(this.trustedState.locks);
    try {
      const detected = await appendAudit(this.trustedState, {
        kind: "tamper_detected", at: now, detail: detectionDetail.slice(0, 200)
      });
      const restored = await appendAudit(detected, {
        kind: "tamper_repair", at: now, detail: "Persistent state restored from the in-memory trusted snapshot."
      });
      this.state = restored;
      await this.persist(this.getState());
      this.trustedState = this.getState();
      try { await this.onTrustedChange(); } catch (error) { console.warn("[Lucy Lock] Watchdog baseline refresh failed after recovery.", error); }
      return true;
    } catch (error) {
      this.state = previousState;
      this.trustedState = previousTrusted;
      this.registry.restoreTrustedSnapshot(previousState.locks);
      throw error;
    }
  }

  async auditIsValid(): Promise<boolean> {
    return verifyAuditChain(this.state);
  }

  fingerprintPayload(): string {
    return stableStringify({ locks: this.registry.list(), revision: this.state.revision, auditHead: this.state.audit.at(-1)?.hash ?? this.state.auditAnchor });
  }

  private async commit(
    input: Parameters<typeof appendAudit>[1],
    now: number,
    rollbackState: LucyState = this.getState()
  ): Promise<void> {
    const withLocks = { ...this.state, locks: this.registry.list() };
    this.state = await appendAudit(withLocks, { ...input, at: now });
    const snapshot = this.getState();
    try {
      await this.persist(snapshot);
    } catch (error) {
      // A failed persistence operation must not leave the in-memory registry
      // claiming that a lock/handoff change was committed.
      this.state = structuredClone(rollbackState);
      this.registry.restoreTrustedSnapshot(rollbackState.locks);
      throw error;
    }
    this.trustedState = structuredClone(snapshot);
    try { await this.onTrustedChange(); }
    catch (error) { console.warn("[Lucy Lock] Watchdog baseline refresh failed after a saved change.", error); }
  }
}
