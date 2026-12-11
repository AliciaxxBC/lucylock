import type { PermissionAction, PermissionContext } from "./types.js";

export function isValidMemberNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value > 0;
}

/** Explicit single-keyholder policy; relationship roles never grant an unlock key. */
export function canPerform(action: PermissionAction, context: PermissionContext): boolean {
  const actor = context.actorMemberNumber;
  if (!isValidMemberNumber(actor) || !isValidMemberNumber(context.wearerMemberNumber)) return false;
  if (!isValidMemberNumber(context.soleKeyholder)) return false;
  if (action === "inspect") return true;
  if (actor === context.wearerMemberNumber) return false;
  const isOwner = context.ownerMemberNumber !== null && actor === context.ownerMemberNumber;
  if (action === "unlock" || action === "handoff") {
    if (isOwner) return false;
    return actor === context.soleKeyholder;
  }
  if (actor === context.soleKeyholder) return true;
  return context.managers.includes(actor);
}

export function assertValidKeyholder(candidate: number, wearer: number, owner: number | null): void {
  if (!isValidMemberNumber(candidate)) throw new Error("Keyholder must be a valid member number.");
  if (candidate === wearer) throw new Error("The wearer cannot be their own sole keyholder.");
  if (owner !== null && candidate === owner) throw new Error("The Bondage Club owner cannot be assigned the Lucy Lock key.");
}
