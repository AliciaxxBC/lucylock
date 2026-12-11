import type { MemberNumber } from "../core/types.js";

interface GamePlayer { MemberNumber?: number; Name?: string; ExtensionSettings?: Record<string, unknown>; }
interface GameItem { Asset?: { Name?: string; Group?: { Name?: string } }; Property?: { LockedBy?: string; LockMemberNumber?: number }; }
interface GameGlobals {
  Player?: GamePlayer;
  InventoryGet?: (character: GamePlayer, group: string) => GameItem | null;
  ServerPlayerIsInChatRoom?: () => boolean;
  ServerPlayerExtensionSettingsSync?: (key: string) => void;
  LZString?: { compressToBase64?: (value: string) => string; decompressFromBase64?: (value: string) => string | null; };
}
export interface EquippedSlotSnapshot { group: string; itemName: string | null; locked: boolean; lockMemberNumber: number | null; }

/** Narrow, defensive boundary around Bondage Club globals. */
export class BondageClubAdapter {
  private readonly game: GameGlobals;
  constructor(game: GameGlobals = globalThis as unknown as GameGlobals) { this.game = game; }
  isAvailable(): boolean { return !!this.game.Player && typeof this.game.Player.MemberNumber === "number"; }
  playerMemberNumber(): MemberNumber | null {
    const number = this.game.Player?.MemberNumber;
    return Number.isSafeInteger(number) && number! > 0 ? number! : null;
  }
  playerName(): string { return this.game.Player?.Name ?? "Unknown player"; }
  isInRoom(): boolean { try { return this.game.ServerPlayerIsInChatRoom?.() === true; } catch { return false; } }
  getSlot(group: string): EquippedSlotSnapshot | null {
    const player = this.game.Player;
    if (!player || typeof this.game.InventoryGet !== "function") return null;
    try {
      const item = this.game.InventoryGet(player, group);
      if (!item) return { group, itemName: null, locked: false, lockMemberNumber: null };
      return { group, itemName: item.Asset?.Name ?? null,
        locked: typeof item.Property?.LockedBy === "string" && item.Property.LockedBy.length > 0,
        lockMemberNumber: Number.isSafeInteger(item.Property?.LockMemberNumber) ? item.Property!.LockMemberNumber! : null };
    } catch { return null; }
  }
  /** Capability detection only; BC hooks are intentionally isolated for the next integration phase. */
  hasExtensionSettingsBridge(): boolean {
    return !!this.game.Player?.ExtensionSettings
      && typeof this.game.LZString?.compressToBase64 === "function"
      && typeof this.game.LZString?.decompressFromBase64 === "function"
      && typeof this.game.ServerPlayerExtensionSettingsSync === "function";
  }
}
