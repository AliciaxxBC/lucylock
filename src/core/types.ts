export type MemberNumber = number;
export type LockStatus = "draft" | "active" | "quarantined" | "released";
export type PermissionAction = "inspect" | "unlock" | "manage" | "handoff" | "recover";

export interface PendingHandoff {
  id: string;
  fromMemberNumber: MemberNumber;
  toMemberNumber: MemberNumber;
  createdAt: number;
  expiresAt: number;
}

export interface SavedItemSnapshot {
  name: string;
  group: string;
  color: unknown;
  craft: unknown;
  /** Result of ItemPropertiesCompress before Lucy Lock applies its padlock. */
  property: Record<string, unknown>;
}

export interface LockRecord {
  id: string;
  wearerMemberNumber: MemberNumber;
  ownerMemberNumber: MemberNumber | null;
  itemGroup: string;
  itemName: string;
  appliedBy: MemberNumber;
  soleKeyholder: MemberNumber;
  managers: MemberNumber[];
  status: LockStatus;
  revision: number;
  createdAt: number;
  updatedAt: number;
  pendingHandoff: PendingHandoff | null;
  expectedFingerprint: string | null;
  /** Original item data, retained so the wearer can restore a removed/swapped item. */
  itemSnapshot: SavedItemSnapshot | null;
}

export type AuditKind =
  | "lock_drafted"
  | "lock_draft_discarded"
  | "lock_activated"
  | "handoff_proposed"
  | "handoff_accepted"
  | "handoff_cancelled"
  | "manager_added"
  | "manager_removed"
  | "unlock_denied"
  | "lock_released"
  | "safeword_release"
  | "tamper_detected"
  | "tamper_repair"
  | "runtime_warning";

export interface AuditEvent {
  id: string;
  at: number;
  kind: AuditKind;
  actor: MemberNumber | null;
  target: MemberNumber | null;
  lockId: string | null;
  detail: string;
  previousHash: string;
  hash: string;
}

export interface LucySettings {
  watchdogEnabled: boolean;
  watchdogIntervalMs: number;
  maxRepairsPerWindow: number;
  repairWindowMs: number;
  cooldownMs: number;
}

export interface LucyState {
  schemaVersion: 1;
  revision: number;
  locks: LockRecord[];
  audit: AuditEvent[];
  auditAnchor: string;
  settings: LucySettings;
}

export interface PermissionContext {
  actorMemberNumber: MemberNumber;
  wearerMemberNumber: MemberNumber;
  ownerMemberNumber: MemberNumber | null;
  soleKeyholder: MemberNumber;
  managers: readonly MemberNumber[];
}

export interface CreateLockInput {
  wearerMemberNumber: MemberNumber;
  ownerMemberNumber?: MemberNumber | null;
  itemGroup: string;
  itemName: string;
  appliedBy: MemberNumber;
  soleKeyholder: MemberNumber;
  managers?: readonly MemberNumber[];
  itemSnapshot?: SavedItemSnapshot | null;
}
