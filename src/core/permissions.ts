import type { PermissionAction, PermissionContext } from "./types.js";

export function isValidMemberNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value > 0;
}

/**
 * Lucy Lock uses an explicit, single-keyholder model.
 * Relationship roles are deliberately not consulted for unlocks: BC owners,
 * friends, lovers, and the original applier get no implicit key.
 */
export function canPerform(action: PermissionAction, context: PermissionContext): boolean {
  const actor = context.actorMemberNumber;
  if (!isValidMemberNumber(actor) || !isValidMemberNumber(context.wearerMemberNumber)) return false;
  if (!isValidMemberNumber(context.soleKeyholder)) return false;

  if (action === "inspect") return true;

  // The wearer may apply/configure their own lock, but never unlock or hand off its key.
  if (actor === context.wearerMemberNumber) return action === "manage";

  // The owner's safety exception is intentionally removed. The owner is not
  // assigned management rights either, even if a stale record lists them.
  const isOwner = context.ownerMemberNumber !== null && actor === context.ownerMemberNumber;
  if (isOwner) return false;

  if (action === "unlock" || action === "handoff") return actor === context.soleKeyholder;

  // Explicit managers may manage settings/recovery, but cannot unlock or
  // transfer the sole key unless they are the current holder.
  if (actor === context.soleKeyholder) return true;
  return context.managers.includes(actor);
}

export function assertValidKeyholder(
  candidate: number,
  wearer: number,
  owner: number | null
): void {
  if (!isValidMemberNumber(candidate)) throw new Error("Keyholder must be a valid member number.");
  if (candidate === wearer) throw new Error("The wearer cannot be their own sole keyholder.");
  if (owner !== null && candidate === owner) {
    throw new Error("The Bondage Club owner cannot be assigned the Lucy Lock key.");
  }
}
