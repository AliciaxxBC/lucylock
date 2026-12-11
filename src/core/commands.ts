/** Commands that can remove, replace, strip, or reconfigure a Lucy-locked slot. */
const BLOCKED_COMMANDS = new Set([
  "/release", "/totalrelease", "/free", "/unlock", "/untie", "/unrestrain", "/unbind",
  "/strip", "/removelocks", "/unlockall", "/releaseall", "/removecollar", "/escape",
  "/cheat", "/bcc", "/safeworditem", "/wardrobe", "/rdress", "/outfit", "/naked",
  "/underwear", "/clothes", "/randomize", "/wrobe", "/wimport1", "/wimport2",
  "/wimport3", "/importlooks", "/apppaste", "/dissolve", "/itemcolor", "/allcolor",
  "/solidity", "/resetinventory", "/resetdifficulty", "/setdevious",
  "/weaken", "/restrain", "/boost", "/hint", "/sleep", "/spin"
]);

const EXIT_COMMANDS = new Set(["/quit", "/leave", "/slowleave", "/poof", "/leaveroom", "/forceleave"]);

const TARGETED_COMMANDS = new Set([
  "/release", "/totalrelease", "/free", "/unlock", "/untie", "/unrestrain", "/unbind",
  "/strip", "/removelocks", "/unlockall", "/releaseall", "/removecollar", "/naked",
  "/underwear", "/clothes", "/randomize", "/wardrobe", "/rdress", "/wrobe",
  "/wimport1", "/wimport2", "/wimport3", "/allcolor"
]);

export function commandName(input: unknown): string | null {
  const first = String(input ?? "").trim().toLowerCase().split(/\s+/)[0] ?? "";
  return first.startsWith("/") && first.length > 1 ? first : null;
}

/**
 * Returns the blocked command name, or null when it may continue.
 * Commands aimed at a different, positively identified room member are not
 * blocked; unknown targets fail closed. Official `/safeword` is never listed.
 */
export function blockedLucyCommand(
  input: unknown,
  hasActiveLucyLock: boolean,
  selfMemberNumber: number | null,
  resolveTargetMember: (token: string) => number | null,
  canLeaveRoom: () => boolean = () => true
): string | null {
  if (!hasActiveLucyLock || !Number.isSafeInteger(selfMemberNumber) || selfMemberNumber === null || selfMemberNumber <= 0) return null;
  const command = commandName(input);
  if (!command) return null;
  if (EXIT_COMMANDS.has(command)) return canLeaveRoom() ? null : command;
  if (!BLOCKED_COMMANDS.has(command)) return null;
  if (TARGETED_COMMANDS.has(command)) {
    const words = String(input ?? "").trim().split(/\s+/);
    const token = words[1];
    if (token) {
      const target = resolveTargetMember(token);
      if (target !== null && target !== selfMemberNumber) return null;
    }
  }
  return command;
}
