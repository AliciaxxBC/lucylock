import { STORAGE_BACKUP_KEY, STORAGE_KEY, WATCHDOG_COOLDOWN_MS, WATCHDOG_INTERVAL_MS, WATCHDOG_MAX_REPAIRS, WATCHDOG_WINDOW_MS } from "../config.js";
import type { LockRecord, LucyState } from "../core/types.js";
import { BondageClubExtensionSettingsStorage, MirroredStorage } from "./GameStorage.js";
import { isLockStatus } from "../core/lockRegistry.js";

export interface KeyValueStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export function createDefaultState(): LucyState {
  return {
    schemaVersion: 1,
    revision: 0,
    locks: [],
    audit: [],
    auditAnchor: "GENESIS",
    settings: {
      watchdogEnabled: true,
      watchdogIntervalMs: WATCHDOG_INTERVAL_MS,
      maxRepairsPerWindow: WATCHDOG_MAX_REPAIRS,
      repairWindowMs: WATCHDOG_WINDOW_MS,
      cooldownMs: WATCHDOG_COOLDOWN_MS
    }
  };
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function validMember(value: unknown): value is number {
  return Number.isSafeInteger(value) && Number(value) > 0;
}

function sanitizeLock(value: unknown): LockRecord | null {
  if (!isObject(value)) return null;
  const owner = value.ownerMemberNumber === null ? null : value.ownerMemberNumber;
  if (typeof value.id !== "string" || value.id.length === 0 || value.id.length > 100
    || !validMember(value.wearerMemberNumber) || !validMember(value.soleKeyholder)
    || !validMember(value.appliedBy) || (owner !== null && !validMember(owner))
    || value.wearerMemberNumber === value.soleKeyholder || owner === value.soleKeyholder
    || typeof value.itemGroup !== "string" || !/^Item[A-Za-z0-9]{1,40}$/.test(value.itemGroup)
    || typeof value.itemName !== "string" || value.itemName.length === 0 || value.itemName.length > 120
    || !isLockStatus(value.status) || !Number.isSafeInteger(value.revision) || !Array.isArray(value.managers)) return null;

  const managers = [...new Set(value.managers.filter(validMember))]
    .filter((member) => member !== value.wearerMemberNumber && member !== owner).slice(0, 100);
  let pendingHandoff: LockRecord["pendingHandoff"] = null;
  if (isObject(value.pendingHandoff) && typeof value.pendingHandoff.id === "string"
    && validMember(value.pendingHandoff.fromMemberNumber) && validMember(value.pendingHandoff.toMemberNumber)
    && value.pendingHandoff.fromMemberNumber === value.soleKeyholder
    && value.pendingHandoff.toMemberNumber !== value.wearerMemberNumber
    && value.pendingHandoff.toMemberNumber !== owner
    && Number.isFinite(value.pendingHandoff.createdAt) && Number.isFinite(value.pendingHandoff.expiresAt)
    && Number(value.pendingHandoff.expiresAt) > Number(value.pendingHandoff.createdAt)) {
    pendingHandoff = {
      id: value.pendingHandoff.id.slice(0, 100),
      fromMemberNumber: Number(value.pendingHandoff.fromMemberNumber),
      toMemberNumber: Number(value.pendingHandoff.toMemberNumber),
      createdAt: Number(value.pendingHandoff.createdAt),
      expiresAt: Number(value.pendingHandoff.expiresAt)
    };
  }

  return {
    id: value.id,
    wearerMemberNumber: Number(value.wearerMemberNumber),
    ownerMemberNumber: owner === null ? null : Number(owner),
    itemGroup: value.itemGroup,
    itemName: value.itemName,
    appliedBy: Number(value.appliedBy),
    soleKeyholder: Number(value.soleKeyholder),
    managers,
    status: value.status,
    revision: Math.max(1, Number(value.revision)),
    createdAt: Number.isFinite(value.createdAt) ? Number(value.createdAt) : 0,
    updatedAt: Number.isFinite(value.updatedAt) ? Number(value.updatedAt) : 0,
    pendingHandoff,
    expectedFingerprint: typeof value.expectedFingerprint === "string" ? value.expectedFingerprint.slice(0, 128) : null,
    itemSnapshot: sanitizeItemSnapshot(value.itemSnapshot, String(value.itemName), String(value.itemGroup))
  };
}

function sanitizeItemSnapshot(value: unknown, itemName: string, itemGroup: string): LockRecord["itemSnapshot"] {
  if (!isObject(value) || value.name !== itemName || value.group !== itemGroup || !isObject(value.property)) return null;
  try {
    if (JSON.stringify(value).length > 150_000) return null;
    return { name: itemName, group: itemGroup, color: value.color ?? null, craft: value.craft ?? null, property: structuredClone(value.property) };
  } catch { return null; }
}

export function sanitizeState(raw: unknown): LucyState | null {
  if (!isObject(raw) || raw.schemaVersion !== 1 || !Array.isArray(raw.locks)) return null;
  const defaults = createDefaultState();
  const locks = raw.locks.map(sanitizeLock).filter((record): record is LockRecord => record !== null).slice(0, 200);
  const auditKinds = new Set(["lock_drafted", "lock_draft_discarded", "lock_activated", "handoff_proposed", "handoff_accepted", "handoff_cancelled", "manager_added", "manager_removed", "unlock_denied", "lock_released", "safeword_release", "tamper_detected", "tamper_repair", "runtime_warning"]);
  const audit = Array.isArray(raw.audit) ? raw.audit.slice(-300).filter((event) => isObject(event)
    && typeof event.id === "string" && typeof event.hash === "string" && typeof event.previousHash === "string"
    && typeof event.kind === "string" && auditKinds.has(event.kind)
    && typeof event.at === "number" && Number.isFinite(event.at)
    && (event.actor === null || event.actor === undefined || validMember(event.actor))
    && (event.target === null || event.target === undefined || validMember(event.target))
    && (event.lockId === null || event.lockId === undefined || typeof event.lockId === "string")
    && (event.detail === undefined || typeof event.detail === "string")) as unknown as LucyState["audit"] : [];
  const settings = isObject(raw.settings) ? raw.settings : {};
  return {
    schemaVersion: 1,
    revision: Number.isSafeInteger(raw.revision) && Number(raw.revision) >= 0 ? Number(raw.revision) : 0,
    locks,
    audit,
    auditAnchor: typeof raw.auditAnchor === "string" ? raw.auditAnchor : "GENESIS",
    settings: {
      watchdogEnabled: settings.watchdogEnabled !== false,
      watchdogIntervalMs: boundedNumber(settings.watchdogIntervalMs, defaults.settings.watchdogIntervalMs, 500, 60_000),
      maxRepairsPerWindow: boundedNumber(settings.maxRepairsPerWindow, defaults.settings.maxRepairsPerWindow, 1, 10),
      repairWindowMs: boundedNumber(settings.repairWindowMs, defaults.settings.repairWindowMs, 5_000, 600_000),
      cooldownMs: boundedNumber(settings.cooldownMs, defaults.settings.cooldownMs, 5_000, 300_000)
    }
  };
}

function boundedNumber(value: unknown, fallback: number, min: number, max: number): number {
  return typeof value === "number" && Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;
}

export class StorageManager {
  constructor(private readonly backend: KeyValueStorage, private readonly key = STORAGE_KEY, private readonly backupKey = STORAGE_BACKUP_KEY) {}

  load(): LucyState {
    const primary = parseAndSanitize(this.backend.getItem(this.key));
    const backup = parseAndSanitize(this.backend.getItem(this.backupKey));
    if (primary && backup) return primary.revision >= backup.revision ? primary : backup;
    return primary ?? backup ?? createDefaultState();
  }

  save(state: LucyState): void {
    const current = this.backend.getItem(this.key);
    if (current) {
      try { this.backend.setItem(this.backupKey, current); } catch { /* The primary write is still attempted. */ }
    }
    this.backend.setItem(this.key, JSON.stringify(state));
  }

  clear(): void {
    this.backend.removeItem(this.key);
    this.backend.removeItem(this.backupKey);
  }

  readRaw(): string | null {
    return this.backend.getItem(this.key);
  }
}

function parseAndSanitize(raw: string | null): LucyState | null {
  if (!raw) return null;
  try { return sanitizeState(JSON.parse(raw)); }
  catch { return null; }
}

export function browserStorage(): KeyValueStorage {
  try {
    const storage = globalThis.localStorage;
    const testKey = "__lucy_lock_storage_test__";
    storage.setItem(testKey, "1");
    storage.removeItem(testKey);
    return storage;
  } catch {
    const memory = new Map<string, string>();
    return {
      getItem: (key) => memory.get(key) ?? null,
      setItem: (key, value) => { memory.set(key, value); },
      removeItem: (key) => { memory.delete(key); }
    };
  }
}

export function preferredStorage(): KeyValueStorage {
  const local = browserStorage();
  try {
    const game = new BondageClubExtensionSettingsStorage();
    return new MirroredStorage([game, local]);
  } catch {
    return local;
  }
}
