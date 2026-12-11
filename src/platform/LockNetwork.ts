import type { LockRecord, MemberNumber } from "../core/types.js";
import { HiddenMessaging } from "./HiddenMessaging.js";

export interface PublicLockRecord {
  id: string;
  wearerMemberNumber: MemberNumber;
  ownerMemberNumber: MemberNumber | null;
  itemGroup: string;
  itemName: string;
  soleKeyholder: MemberNumber;
  managers: MemberNumber[];
  status: "active" | "quarantined";
  revision: number;
  pendingHandoff: LockRecord["pendingHandoff"];
}

function validMember(value: unknown): value is number {
  return Number.isSafeInteger(value) && Number(value) > 0;
}
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function toPublic(record: LockRecord): PublicLockRecord {
  return {
    id: record.id,
    wearerMemberNumber: record.wearerMemberNumber,
    ownerMemberNumber: record.ownerMemberNumber,
    itemGroup: record.itemGroup,
    itemName: record.itemName,
    soleKeyholder: record.soleKeyholder,
    managers: [...record.managers],
    status: record.status === "quarantined" ? "quarantined" : "active",
    revision: record.revision,
    pendingHandoff: record.pendingHandoff ? { ...record.pendingHandoff } : null
  };
}

function parsePublic(value: unknown, sender: number): PublicLockRecord | null {
  if (!isRecord(value) || typeof value.id !== "string" || value.id.length === 0 || value.id.length > 100
    || value.wearerMemberNumber !== sender || !validMember(value.soleKeyholder)
    || value.soleKeyholder === sender || (value.ownerMemberNumber !== null && !validMember(value.ownerMemberNumber))
    || value.ownerMemberNumber === value.soleKeyholder
    || typeof value.itemGroup !== "string" || !/^Item[A-Za-z0-9]{1,40}$/.test(value.itemGroup)
    || typeof value.itemName !== "string" || value.itemName.length === 0 || value.itemName.length > 120
    || (value.status !== "active" && value.status !== "quarantined")
    || !Number.isSafeInteger(value.revision) || Number(value.revision) < 1 || !Array.isArray(value.managers)) return null;
  const managers = [...new Set(value.managers.filter(validMember))].filter(member => member !== sender && member !== value.ownerMemberNumber).slice(0, 100);
  let pending: LockRecord["pendingHandoff"] = null;
  if (isRecord(value.pendingHandoff) && typeof value.pendingHandoff.id === "string"
    && value.pendingHandoff.fromMemberNumber === value.soleKeyholder
    && validMember(value.pendingHandoff.toMemberNumber)
    && value.pendingHandoff.toMemberNumber !== sender
    && value.pendingHandoff.toMemberNumber !== value.ownerMemberNumber
    && Number.isFinite(value.pendingHandoff.createdAt) && Number.isFinite(value.pendingHandoff.expiresAt)
    && Number(value.pendingHandoff.expiresAt) > Number(value.pendingHandoff.createdAt)) {
    pending = {
      id: value.pendingHandoff.id.slice(0, 100),
      fromMemberNumber: value.soleKeyholder,
      toMemberNumber: Number(value.pendingHandoff.toMemberNumber),
      createdAt: Number(value.pendingHandoff.createdAt),
      expiresAt: Number(value.pendingHandoff.expiresAt)
    };
  }
  return {
    id: value.id,
    wearerMemberNumber: sender,
    ownerMemberNumber: value.ownerMemberNumber === null ? null : Number(value.ownerMemberNumber),
    itemGroup: value.itemGroup,
    itemName: value.itemName,
    soleKeyholder: Number(value.soleKeyholder),
    managers,
    status: value.status,
    revision: Number(value.revision),
    pendingHandoff: pending
  };
}

/** Publishes a small, sanitised room snapshot and carries permission-checked key handoff requests. */
export class LockNetwork {
  private readonly remote = new Map<number, Map<string, PublicLockRecord>>();
  private readonly lastSeen = new Map<number, number>();
  private readonly revisionFloor = new Map<number, Map<string, { id: string; revision: number }>>();
  private readonly retiredIds = new Map<number, Map<string, Set<string>>>();
  private readonly listeners = new Set<() => void>();
  private unsubscribePackets: (() => void) | null = null;
  private pruneTimer: ReturnType<typeof setInterval> | null = null;
  private started = false;

  constructor(private readonly messaging: HiddenMessaging, private readonly getLocalLocks: () => LockRecord[], private readonly getCurrentMember: () => number | null) {}

  start(): void {
    if (this.started) return;
    this.messaging.start();
    this.unsubscribePackets = this.messaging.on("locks:sync", (data, sender) => this.receiveSync(data, sender));
    this.pruneTimer = setInterval(() => this.pruneStale(), 15_000);
    this.started = true;
  }

  stop(): void {
    if (this.pruneTimer) clearInterval(this.pruneTimer);
    this.pruneTimer = null;
    this.unsubscribePackets?.();
    this.unsubscribePackets = null;
    this.remote.clear();
    this.lastSeen.clear();
    this.revisionFloor.clear();
    this.retiredIds.clear();
    this.started = false;
    this.messaging.stop();
    this.notify();
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  getRemoteLocks(): PublicLockRecord[] {
    this.pruneStale();
    return [...this.remote.values()].flatMap(records => [...records.values()]);
  }

  getRemoteLock(wearer: number, group: string): PublicLockRecord | null {
    this.pruneStale();
    return this.remote.get(wearer)?.get(group) ?? null;
  }

  publishLocal(): boolean {
    const member = this.getCurrentMember();
    if (!member) return false;
    const records = this.getLocalLocks().filter(record => record.status === "active" || record.status === "quarantined").slice(0, 64).map(toPublic);
    return this.messaging.send("locks:sync", { wearerMemberNumber: member, locks: records });
  }

  requestHandoff(record: PublicLockRecord, targetMemberNumber: number): boolean {
    const me = this.getCurrentMember();
    if (!me || me !== record.soleKeyholder || me === record.ownerMemberNumber || !validMember(targetMemberNumber)
      || targetMemberNumber === record.wearerMemberNumber || targetMemberNumber === record.ownerMemberNumber) return false;
    return this.messaging.send("handoff:offer", { lockId: record.id, targetMemberNumber }, record.wearerMemberNumber);
  }

  acceptHandoff(record: PublicLockRecord): boolean {
    const me = this.getCurrentMember();
    const pending = record.pendingHandoff;
    if (!me || !pending || me !== pending.toMemberNumber || me === record.wearerMemberNumber || me === record.ownerMemberNumber) return false;
    if (Date.now() > pending.expiresAt) return false;
    return this.messaging.send("handoff:accept", { lockId: record.id, handoffId: pending.id }, record.wearerMemberNumber);
  }

  cancelHandoff(record: PublicLockRecord): boolean {
    const me = this.getCurrentMember();
    const pending = record.pendingHandoff;
    if (!me || !pending || me !== pending.fromMemberNumber || me !== record.soleKeyholder) return false;
    return this.messaging.send("handoff:cancel", { lockId: record.id, handoffId: pending.id }, record.wearerMemberNumber);
  }

  updateManager(record: PublicLockRecord, manager: number, enabled: boolean): boolean {
    const me = this.getCurrentMember();
    if (!me || !validMember(manager) || me === record.ownerMemberNumber ||
      (me !== record.soleKeyholder && !record.managers.includes(me))) return false;
    return this.messaging.send("manager:update", { lockId: record.id, managerMemberNumber: manager, enabled }, record.wearerMemberNumber);
  }

  private receiveSync(data: Record<string, unknown>, sender: any): void {
    const senderNumber = sender?.MemberNumber;
    if (!validMember(senderNumber) || sender?.IsPlayer?.() || senderNumber === this.getCurrentMember()
      || data.wearerMemberNumber !== senderNumber || !Array.isArray(data.locks)) return;

    if (data.locks.length > 64) return;
    const parsedRecords = data.locks.map(raw => parsePublic(raw, senderNumber));
    // Reject the whole snapshot if any entry is malformed or duplicates an
    // item group. A partial bad packet must never erase previously good locks.
    if (parsedRecords.some(record => record === null)) return;
    const parsed = parsedRecords as PublicLockRecord[];
    if (new Set(parsed.map(record => record.itemGroup)).size !== parsed.length) return;

    const previous = this.remote.get(senderNumber) ?? new Map<string, PublicLockRecord>();
    const floors = this.revisionFloor.get(senderNumber) ?? new Map<string, { id: string; revision: number }>();
    const retiredByGroup = this.retiredIds.get(senderNumber) ?? new Map<string, Set<string>>();
    const next = new Map<string, PublicLockRecord>();

    for (const record of parsed) {
      const floor = floors.get(record.itemGroup);
      const retired = retiredByGroup.get(record.itemGroup) ?? new Set<string>();
      if (retired.has(record.id)) continue;

      if (floor && record.id === floor.id && record.revision <= floor.revision) {
        const lastAccepted = previous.get(record.itemGroup);
        if (lastAccepted?.id === record.id) next.set(record.itemGroup, lastAccepted);
        // If the previous lock was already withdrawn, this is a replay and is ignored.
        continue;
      }

      if (floor && record.id !== floor.id) {
        retired.add(floor.id);
        retiredByGroup.set(record.itemGroup, retired);
      }
      floors.set(record.itemGroup, { id: record.id, revision: record.revision });
      next.set(record.itemGroup, record);
    }

    // An omitted record is a withdrawal. Remember its id so a delayed older
    // snapshot cannot resurrect a lock after the wearer has released it.
    for (const [group, old] of previous) {
      if (next.has(group)) continue;
      const retired = retiredByGroup.get(group) ?? new Set<string>();
      retired.add(old.id);
      retiredByGroup.set(group, retired);
    }

    this.revisionFloor.set(senderNumber, floors);
    this.retiredIds.set(senderNumber, retiredByGroup);
    if (next.size === 0) this.remote.delete(senderNumber);
    else this.remote.set(senderNumber, next);
    this.lastSeen.set(senderNumber, Date.now());
    this.notify();
  }

  private pruneStale(now = Date.now()): void {
    let changed = false;
    for (const [member, lastSeen] of this.lastSeen) {
      if (now - lastSeen <= 45_000) continue;
      this.lastSeen.delete(member);
      this.remote.delete(member);
      this.revisionFloor.delete(member);
      this.retiredIds.delete(member);
      changed = true;
    }
    if (changed) this.notify();
  }

  private notify(): void {
    for (const listener of [...this.listeners]) listener();
  }
}
