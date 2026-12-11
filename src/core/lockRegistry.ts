import { HANDOFF_DEFAULT_TTL_MS, HANDOFF_MAX_TTL_MS } from "../config.js";
import { assertValidKeyholder, canPerform, isValidMemberNumber } from "./permissions.js";
import type { CreateLockInput, LockRecord, LockStatus, MemberNumber, PendingHandoff, PermissionAction } from "./types.js";

export type IdFactory = () => string;

function defaultId(): string {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  throw new Error("A cryptographically secure random UUID source is required.");
}

function validItemGroup(value: string): boolean {
  return /^Item[A-Za-z0-9]{1,40}$/.test(value);
}

export class LockRegistry {
  private readonly records = new Map<string, LockRecord>();

  constructor(initial: readonly LockRecord[] = [], private readonly makeId: IdFactory = defaultId) {
    for (const record of initial) this.records.set(record.id, structuredClone(record));
  }

  list(): LockRecord[] {
    return [...this.records.values()].map((record) => structuredClone(record));
  }

  get(id: string): LockRecord | null {
    const record = this.records.get(id);
    return record ? structuredClone(record) : null;
  }

  createDraft(input: CreateLockInput, now = Date.now()): LockRecord {
    if (!isValidMemberNumber(input.wearerMemberNumber) || !isValidMemberNumber(input.appliedBy)) {
      throw new Error("Wearer and applier must be valid member numbers.");
    }
    const owner = input.ownerMemberNumber ?? null;
    if (owner !== null && !isValidMemberNumber(owner)) throw new Error("Owner member number is invalid.");
    assertValidKeyholder(input.soleKeyholder, input.wearerMemberNumber, owner);
    if (!validItemGroup(input.itemGroup)) throw new Error("Item group must look like a Bondage Club item group (for example ItemTorso).");
    if (typeof input.itemName !== "string" || input.itemName.trim().length === 0 || input.itemName.length > 120) {
      throw new Error("Item name is required and must be 120 characters or fewer.");
    }

    const managers = [...new Set(input.managers ?? [])];
    if (managers.some((member) => !isValidMemberNumber(member) || member === input.wearerMemberNumber || member === owner)) {
      throw new Error("The wearer and Bondage Club owner cannot be assigned manager permissions.");
    }
    const record: LockRecord = {
      id: this.makeId(),
      wearerMemberNumber: input.wearerMemberNumber,
      ownerMemberNumber: owner,
      itemGroup: input.itemGroup,
      itemName: input.itemName.trim(),
      appliedBy: input.appliedBy,
      soleKeyholder: input.soleKeyholder,
      managers,
      status: "draft",
      revision: 1,
      createdAt: now,
      updatedAt: now,
      pendingHandoff: null,
      expectedFingerprint: null,
      itemSnapshot: input.itemSnapshot ? structuredClone(input.itemSnapshot) : null
    };
    this.records.set(record.id, record);
    return structuredClone(record);
  }

  discardDraft(id: string, actor: MemberNumber): void {
    const record = this.require(id);
    if (record.status !== "draft" || actor !== record.wearerMemberNumber) throw new Error("Only the wearer can discard an unapplied draft.");
    this.records.delete(id);
  }


  updateDraftSnapshot(id: string, actor: MemberNumber, snapshot: NonNullable<LockRecord["itemSnapshot"]>, now = Date.now()): LockRecord {
    const record = this.require(id);
    if (record.status !== "draft" || actor !== record.wearerMemberNumber) {
      throw new Error("Only the wearer can update an unapplied draft snapshot.");
    }
    if (snapshot.name !== record.itemName || snapshot.group !== record.itemGroup) {
      throw new Error("The updated snapshot does not match the draft item.");
    }
    const next = { ...record, itemSnapshot: structuredClone(snapshot), revision: record.revision + 1, updatedAt: now };
    this.records.set(id, next);
    return structuredClone(next);
  }

  activate(id: string, actor: MemberNumber, now = Date.now()): LockRecord {
    const record = this.require(id);
    this.assertPermission("manage", record, actor);
    if (record.status !== "draft") throw new Error("Only a draft lock can be activated.");
    return this.update(record, { status: "active" }, now);
  }

  proposeHandoff(
    id: string,
    actor: MemberNumber,
    target: MemberNumber,
    now = Date.now(),
    ttlMs = HANDOFF_DEFAULT_TTL_MS
  ): PendingHandoff {
    const record = this.require(id);
    this.assertPermission("handoff", record, actor);
    if (record.status !== "active") throw new Error("Only an active lock can hand off its key.");
    if (record.pendingHandoff && now <= record.pendingHandoff.expiresAt) {
      throw new Error("A handoff invitation is already pending for this lock.");
    }
    assertValidKeyholder(target, record.wearerMemberNumber, record.ownerMemberNumber);
    if (target === record.soleKeyholder) throw new Error("That member already holds the key.");
    if (!Number.isFinite(ttlMs) || ttlMs < 10_000 || ttlMs > HANDOFF_MAX_TTL_MS) {
      throw new Error("Handoff expiry must be between 10 seconds and 24 hours.");
    }
    const pending: PendingHandoff = {
      id: this.makeId(),
      fromMemberNumber: actor,
      toMemberNumber: target,
      createdAt: now,
      expiresAt: now + ttlMs
    };
    this.update(record, { pendingHandoff: pending }, now);
    return structuredClone(pending);
  }

  acceptHandoff(id: string, actor: MemberNumber, handoffId: string, now = Date.now()): LockRecord {
    const record = this.require(id);
    const pending = record.pendingHandoff;
    if (!pending || pending.id !== handoffId) throw new Error("Handoff request does not exist.");
    if (now > pending.expiresAt) throw new Error("Handoff request expired.");
    if (actor !== pending.toMemberNumber) throw new Error("Only the invited keyholder can accept this handoff.");
    if (record.soleKeyholder !== pending.fromMemberNumber) throw new Error("The current keyholder changed; handoff was invalidated.");
    assertValidKeyholder(actor, record.wearerMemberNumber, record.ownerMemberNumber);
    return this.update(record, { soleKeyholder: actor, pendingHandoff: null }, now);
  }

  cancelHandoff(id: string, actor: MemberNumber, now = Date.now()): LockRecord {
    const record = this.require(id);
    const pending = record.pendingHandoff;
    if (!pending) throw new Error("There is no pending handoff.");
    if (actor !== pending.fromMemberNumber || actor !== record.soleKeyholder) {
      throw new Error("Only the current keyholder who proposed the handoff can cancel it.");
    }
    return this.update(record, { pendingHandoff: null }, now);
  }

  setManager(id: string, actor: MemberNumber, manager: MemberNumber, enabled: boolean, now = Date.now()): LockRecord {
    const record = this.require(id);
    this.assertPermission("manage", record, actor);
    if (!isValidMemberNumber(manager) || manager === record.wearerMemberNumber || manager === record.ownerMemberNumber) {
      throw new Error("The wearer and Bondage Club owner cannot be assigned manager permissions.");
    }
    const managers = new Set(record.managers);
    if (enabled) managers.add(manager);
    else managers.delete(manager);
    return this.update(record, { managers: [...managers] }, now);
  }

  release(id: string, actor: MemberNumber, now = Date.now()): LockRecord {
    const record = this.require(id);
    this.assertPermission("unlock", record, actor);
    if (record.status !== "active" && record.status !== "quarantined") throw new Error("Only an active or quarantined lock can be released.");
    return this.update(record, { status: "released", pendingHandoff: null }, now);
  }


  releaseForSafeword(id: string, now = Date.now()): LockRecord {
    const record = this.require(id);
    if (record.status !== "active" && record.status !== "quarantined") {
      throw new Error("Only an active or quarantined lock can be released by the official safeword.");
    }
    return this.update(record, { status: "released", pendingHandoff: null }, now);
  }

  quarantine(id: string, now = Date.now()): LockRecord {
    const record = this.require(id);
    if (record.status !== "active") return structuredClone(record);
    return this.update(record, { status: "quarantined" }, now);
  }

  restoreTrustedSnapshot(records: readonly LockRecord[]): void {
    this.records.clear();
    for (const record of records) this.records.set(record.id, structuredClone(record));
  }

  private require(id: string): LockRecord {
    const record = this.records.get(id);
    if (!record) throw new Error(`Unknown Lucy Lock record: ${id}`);
    return record;
  }

  private assertPermission(action: PermissionAction, record: LockRecord, actor: MemberNumber): void {
    const allowed = canPerform(action, {
      actorMemberNumber: actor,
      wearerMemberNumber: record.wearerMemberNumber,
      ownerMemberNumber: record.ownerMemberNumber,
      soleKeyholder: record.soleKeyholder,
      managers: record.managers
    });
    if (!allowed) throw new Error(`Permission denied: ${action}.`);
  }

  private update(record: LockRecord, patch: Partial<Pick<LockRecord, "soleKeyholder" | "managers" | "status" | "pendingHandoff">>, now: number): LockRecord {
    const next: LockRecord = { ...record, ...patch, revision: record.revision + 1, updatedAt: now };
    this.records.set(record.id, next);
    return structuredClone(next);
  }
}

export function isLockStatus(value: unknown): value is LockStatus {
  return value === "draft" || value === "active" || value === "quarantined" || value === "released";
}
