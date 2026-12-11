import { appendAudit, verifyAuditChain } from "../../core/auditLog.js";
import { LockRegistry } from "../../core/lockRegistry.js";
import { stableStringify } from "../../core/integrity.js";
import type { CreateLockInput, LucyState, MemberNumber, PendingHandoff } from "../../core/types.js";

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
    const record = this.registry.createDraft(input, now);
    await this.commit({ kind: "lock_drafted", actor: input.appliedBy, target: input.wearerMemberNumber, lockId: record.id, detail: `${record.itemGroup}: ${record.itemName}` }, now);
    return record;
  }

  async activate(id: string, actor: MemberNumber, now = Date.now()) {
    const record = this.registry.activate(id, actor, now);
    await this.commit({ kind: "lock_activated", actor, target: record.wearerMemberNumber, lockId: id }, now);
    return record;
  }

  async proposeHandoff(id: string, actor: MemberNumber, target: MemberNumber, now = Date.now(), ttlMs?: number): Promise<PendingHandoff> {
    const pending = this.registry.proposeHandoff(id, actor, target, now, ttlMs);
    await this.commit({ kind: "handoff_proposed", actor, target, lockId: id, detail: `Handoff invitation expires at ${pending.expiresAt}.` }, now);
    return pending;
  }

  async acceptHandoff(id: string, actor: MemberNumber, handoffId: string, now = Date.now()) {
    const record = this.registry.acceptHandoff(id, actor, handoffId, now);
    await this.commit({ kind: "handoff_accepted", actor, target: record.wearerMemberNumber, lockId: id }, now);
    return record;
  }

  async cancelHandoff(id: string, actor: MemberNumber, now = Date.now()) {
    const record = this.registry.cancelHandoff(id, actor, now);
    await this.commit({ kind: "handoff_cancelled", actor, lockId: id }, now);
    return record;
  }

  async setManager(id: string, actor: MemberNumber, manager: MemberNumber, enabled: boolean, now = Date.now()) {
    const record = this.registry.setManager(id, actor, manager, enabled, now);
    await this.commit({ kind: enabled ? "manager_added" : "manager_removed", actor, target: manager, lockId: id }, now);
    return record;
  }

  async release(id: string, actor: MemberNumber, now = Date.now()) {
    const record = this.registry.release(id, actor, now);
    await this.commit({ kind: "lock_released", actor, target: record.wearerMemberNumber, lockId: id }, now);
    return record;
  }

  async recordDeniedUnlock(id: string, actor: MemberNumber, detail: string, now = Date.now()): Promise<void> {
    await this.commit({ kind: "unlock_denied", actor, lockId: id, detail }, now);
  }

  async restoreLastKnownGood(now = Date.now(), detectionDetail = "Persistent state differed from the trusted snapshot."): Promise<boolean> {
    this.registry.restoreTrustedSnapshot(this.trustedState.locks);
    const detected = await appendAudit(this.trustedState, {
      kind: "tamper_detected", at: now, detail: detectionDetail.slice(0, 200)
    });
    const restored = await appendAudit(detected, {
      kind: "tamper_repair", at: now, detail: "Persistent state restored from the in-memory trusted snapshot."
    });
    this.state = restored;
    await this.persist(this.getState());
    this.trustedState = this.getState();
    await this.onTrustedChange();
    return true;
  }

  async auditIsValid(): Promise<boolean> {
    return verifyAuditChain(this.state);
  }

  fingerprintPayload(): string {
    return stableStringify({ locks: this.registry.list(), revision: this.state.revision, auditHead: this.state.audit.at(-1)?.hash ?? this.state.auditAnchor });
  }

  private async commit(input: Parameters<typeof appendAudit>[1], now: number): Promise<void> {
    const withLocks = { ...this.state, locks: this.registry.list() };
    this.state = await appendAudit(withLocks, { ...input, at: now });
    const snapshot = this.getState();
    await this.persist(snapshot);
    this.trustedState = structuredClone(snapshot);
    await this.onTrustedChange();
  }
}
