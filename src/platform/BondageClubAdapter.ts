import type { MemberNumber, SavedItemSnapshot } from "../core/types.js";
import { stableStringify } from "../core/integrity.js";
import { BC_BASE_LOCK, LUCY_PADLOCK_ASSET } from "./LucyLockConstants.js";
import { markLucyItem } from "./LucyItemMarker.js";

export interface EquippedSlotSnapshot {
  group: string;
  itemName: string;
  locked: boolean;
  lockMemberNumber: number | null;
}

function clone<T>(value: T): T {
  if (value === undefined) return value;
  return JSON.parse(JSON.stringify(value)) as T;
}

function stripLucyLockProperties(properties: Record<string, unknown>): Record<string, unknown> {
  const result = clone(properties);
  delete result.LockedBy;
  delete result.LockMemberNumber;
  delete result.LucyLock;
  delete result.LucyAppliedBy;
  if (Array.isArray(result.Effect)) result.Effect = result.Effect.filter(value => value !== "Lock");
  return result;
}

/** Narrow, defensive boundary around Bondage Club R134 globals. */
export class BondageClubAdapter {
  private readonly game: any;
  constructor(game: any = globalThis as any) { this.game = game; }

  isAvailable(): boolean {
    return !!this.game.Player && Number.isSafeInteger(this.game.Player.MemberNumber);
  }

  async waitForPlayer(timeoutMs = Number.POSITIVE_INFINITY): Promise<void> {
    const started = Date.now();
    while (Date.now() - started < timeoutMs) {
      // Match Divine's login gate; storage independently checks LZString readiness.
      if (this.isAvailable() && this.game.Player.ExtensionSettings) return;
      await new Promise(resolve => setTimeout(resolve, 250));
    }
    throw new Error("Bondage Club player data did not become ready in time.");
  }

  playerMemberNumber(): MemberNumber | null {
    const number = this.game.Player?.MemberNumber;
    return Number.isSafeInteger(number) && number > 0 ? number : null;
  }

  ownerMemberNumber(): MemberNumber | null {
    const number = this.game.Player?.Ownership?.MemberNumber;
    return Number.isSafeInteger(number) && number > 0 ? number : null;
  }

  isCurrentOwner(member: MemberNumber): boolean {
    try {
      const check = this.game.Player?.IsOwnedByMemberNumber;
      if (typeof check === "function") {
        const result = check.call(this.game.Player, member);
        if (typeof result === "boolean") return result;
      }
    } catch { /* Older clients may not expose the relationship helper. */ }
    return this.ownerMemberNumber() === member;
  }

  playerName(): string { return this.game.Player?.Name ?? "Unknown player"; }
  isInRoom(): boolean { try { return this.game.ServerPlayerIsInChatRoom?.() === true; } catch { return false; } }

  playerCanInteract(): boolean {
    try {
      const canInteract = this.game.Player?.CanInteract;
      return typeof canInteract === "function" && canInteract.call(this.game.Player) === true;
    } catch { return false; }
  }

  listEquippedSlots(): EquippedSlotSnapshot[] {
    const appearance = this.game.Player?.Appearance;
    if (!Array.isArray(appearance)) return [];
    return appearance.map((item: any) => ({
      group: String(item?.Asset?.Group?.Name ?? ""),
      itemName: String(item?.Asset?.Name ?? ""),
      locked: typeof item?.Property?.LockedBy === "string" && item.Property.LockedBy.length > 0,
      lockMemberNumber: Number.isSafeInteger(item?.Property?.LockMemberNumber) ? item.Property.LockMemberNumber : null
    })).filter((item: EquippedSlotSnapshot) => /^Item[A-Za-z0-9]{1,40}$/.test(item.group) && item.itemName.length > 0);
  }

  readSlot(group: string): { ok: boolean; item: any | null } {
    if (!this.game.Player || typeof this.game.InventoryGet !== "function") return { ok: false, item: null };
    try { return { ok: true, item: this.game.InventoryGet(this.game.Player, group) ?? null }; }
    catch { return { ok: false, item: null }; }
  }

  getSlot(group: string): any | null {
    return this.readSlot(group).item;
  }

  isItemGroup(group: string): boolean {
    const player = this.game.Player;
    if (!player || typeof this.game.AssetGroupGet !== "function") return false;
    try {
      const definition = this.game.AssetGroupGet(player.AssetFamily, group);
      return !!definition && typeof definition.IsItem === "function" && definition.IsItem() === true;
    } catch { return false; }
  }

  snapshotItem(group: string): SavedItemSnapshot {
    const item = this.getSlot(group);
    if (!item?.Asset?.Name) throw new Error(`There is no equipped item in ${group}.`);
    if (!this.isItemGroup(group)) throw new Error(`${group} is not a Bondage Club item slot.`);
    if (item.Property?.LockedBy || item.Property?.Effect?.includes?.("Lock")) throw new Error("That item is already locked.");
    return this.snapshotFromItem(item, group);
  }

  /** Captures the canonical item data after BC has validated Lucy's base lock. */
  snapshotLockedItem(group: string): SavedItemSnapshot {
    const item = this.getSlot(group);
    if (!item?.Asset?.Name || item.Property?.LockedBy !== BC_BASE_LOCK || item.Property?.LucyLock !== true
      || !Number.isSafeInteger(item.Property?.LockMemberNumber) || item.Property.LockMemberNumber <= 0) {
      throw new Error("The newly applied Lucy Lock item could not be verified for snapshotting.");
    }
    return this.snapshotFromItem(item, group);
  }

  private snapshotFromItem(item: any, group: string): SavedItemSnapshot {
    const property = this.game.ItemPropertiesCompress?.(item) ?? clone(item.Property ?? {});
    const clean = stripLucyLockProperties(property as Record<string, unknown>);
    const snapshot: SavedItemSnapshot = {
      name: item.Asset.Name,
      group,
      color: clone(item.Color ?? null),
      craft: clone(item.Craft ?? null),
      property: clean
    };
    if (JSON.stringify(snapshot).length > 150_000) throw new Error("The equipped item's saved data is too large to store safely.");
    return snapshot;
  }

  applyLucyLock(group: string, keyholder: MemberNumber, appliedBy: MemberNumber = keyholder): void {
    const player = this.game.Player;
    const item = this.getSlot(group);
    if (!player || !item) throw new Error(`The item in ${group} is no longer equipped.`);
    if (typeof this.game.InventoryLock !== "function") throw new Error("Bondage Club's InventoryLock API is unavailable.");
    if (item.Property?.LockedBy || item.Property?.Effect?.includes?.("Lock")) throw new Error("That item is already locked.");

    // R134 InventoryLock signature: (Character, itemOrGroup, lockAssetName, appliedBy).
    this.game.InventoryLock(player, group, LUCY_PADLOCK_ASSET, keyholder);
    const locked = this.getSlot(group);
    if (!locked) throw new Error("Bondage Club did not return the locked item.");
    locked.Property ??= {};
    locked.Property.LockedBy = BC_BASE_LOCK;
    locked.Property.LockMemberNumber = keyholder;
    locked.Property.LucyAppliedBy = appliedBy;
    locked.Property.Effect = [...new Set([...(locked.Property.Effect ?? []), "Lock"])];
    markLucyItem(locked);
    this.validateLockedItem(locked, keyholder);
  }

  private validateLockedItem(item: any, keyholder: MemberNumber): void {
    this.game.ValidationSanitizeLock?.(this.game.Player, item);
    this.game.ValidationSanitizeProperties?.(this.game.Player, item);
    if (item.Property?.LockedBy !== BC_BASE_LOCK || item.Property?.LockMemberNumber !== keyholder) {
      throw new Error("Bondage Club rejected the Lucy Lock padlock properties; no lock record was saved.");
    }
    markLucyItem(item);
  }

  /** Updates the native base-lock key number as part of an accepted Lucy handoff. */
  updateLockKeyholder(
    record: { itemGroup: string; itemName: string; soleKeyholder: number },
    nextKeyholder: MemberNumber,
    pushAppearance = true
  ): boolean {
    if (!Number.isSafeInteger(nextKeyholder) || nextKeyholder <= 0) return false;
    const item = this.getSlot(record.itemGroup);
    if (!item || item.Asset?.Name !== record.itemName || item.Property?.LockedBy !== BC_BASE_LOCK
      || item.Property?.LucyLock !== true || item.Property?.LockMemberNumber !== record.soleKeyholder) return false;
    item.Property.LockMemberNumber = nextKeyholder;
    try { this.validateLockedItem(item, nextKeyholder); }
    catch {
      item.Property.LockMemberNumber = record.soleKeyholder;
      try { this.validateLockedItem(item, record.soleKeyholder); } catch { /* caller will quarantine/report the inconsistent state */ }
      return false;
    }
    if (pushAppearance) this.refreshPlayer();
    return item.Property?.LockedBy === BC_BASE_LOCK
      && item.Property?.LockMemberNumber === nextKeyholder
      && item.Property?.LucyLock === true;
  }

  /** Distinguishes a genuine item mismatch from a transient InventoryGet failure. */
  inspectLock(record: { itemGroup: string; itemName: string; soleKeyholder: number; itemSnapshot: SavedItemSnapshot | null }): { available: boolean; intact: boolean } {
    const read = this.readSlot(record.itemGroup);
    if (!read.ok) return { available: false, intact: false };
    const item = read.item;
    if (!item) return { available: true, intact: false };
    if (item.Asset?.Name !== record.itemName || !record.itemSnapshot) return { available: true, intact: false };
    if (item.Property?.LockedBy !== BC_BASE_LOCK || item.Property?.LockMemberNumber !== record.soleKeyholder || item.Property?.LucyLock !== true) {
      return { available: true, intact: false };
    }
    try {
      const currentProperty = this.game.ItemPropertiesCompress?.(item) ?? clone(item.Property ?? {});
      const clean = stripLucyLockProperties(currentProperty as Record<string, unknown>);
      return {
        available: true,
        intact: stableStringify(item.Color ?? null) === stableStringify(record.itemSnapshot.color)
          && stableStringify(item.Craft ?? null) === stableStringify(record.itemSnapshot.craft)
          && stableStringify(clean) === stableStringify(record.itemSnapshot.property)
      };
    } catch { return { available: false, intact: false }; }
  }

  isIntact(record: { itemGroup: string; itemName: string; soleKeyholder: number; itemSnapshot: SavedItemSnapshot | null }): boolean {
    const result = this.inspectLock(record);
    return result.available && result.intact;
  }

  isLegitimateUnlock(record: { itemGroup: string; itemName: string; itemSnapshot: SavedItemSnapshot | null }): boolean {
    const read = this.readSlot(record.itemGroup);
    if (!read.ok) return false;
    const item = read.item;
    if (!item || item.Asset?.Name !== record.itemName || !record.itemSnapshot) return false;
    if (item.Property?.LockedBy || item.Property?.LockMemberNumber || item.Property?.Effect?.includes?.("Lock")) return false;
    try {
      const currentProperty = this.game.ItemPropertiesCompress?.(item) ?? clone(item.Property ?? {});
      const clean = stripLucyLockProperties(currentProperty as Record<string, unknown>);
      return stableStringify(item.Color ?? null) === stableStringify(record.itemSnapshot.color)
        && stableStringify(item.Craft ?? null) === stableStringify(record.itemSnapshot.craft)
        && stableStringify(clean) === stableStringify(record.itemSnapshot.property);
    } catch { return false; }
  }

  restoreLockedItem(record: { itemGroup: string; itemName: string; soleKeyholder: number; appliedBy?: MemberNumber; itemSnapshot: SavedItemSnapshot | null }): boolean {
    const snapshot = record.itemSnapshot;
    if (!snapshot) return false;
    const player = this.game.Player;
    if (!player || typeof this.game.ServerBundledItemToAppearanceItem !== "function") return false;
    const bundle = {
      Name: snapshot.name,
      Group: snapshot.group,
      Color: clone(snapshot.color),
      Craft: clone(snapshot.craft),
      Property: clone(snapshot.property)
    };
    let restored: any;
    try { restored = this.game.ServerBundledItemToAppearanceItem(player.AssetFamily, bundle); }
    catch { return false; }
    if (!restored || restored.Asset?.Name !== record.itemName) return false;
    restored.Property ??= {};
    restored.Property.LockedBy = BC_BASE_LOCK;
    restored.Property.LockMemberNumber = record.soleKeyholder;
    if (Number.isSafeInteger(record.appliedBy) && Number(record.appliedBy) > 0) {
      restored.Property.LucyAppliedBy = record.appliedBy;
    }
    restored.Property.Effect = [...new Set([...(restored.Property.Effect ?? []), "Lock"])];
    markLucyItem(restored);
    this.validateLockedItem(restored, record.soleKeyholder);

    player.Appearance = player.Appearance.filter((item: any) => item?.Asset?.Group?.Name !== record.itemGroup);
    player.Appearance.push(restored);
    this.refreshPlayer();
    return true;
  }

  refreshPlayer(): void {
    try { this.game.CharacterRefresh?.(this.game.Player, false); } catch { /* appearance push below may still work */ }
    this.pushAppearance();
  }

  pushAppearance(): void {
    try {
      if (this.isInRoom()) this.game.ChatRoomCharacterUpdate?.(this.game.Player);
      else this.game.ServerPlayerAppearanceSync?.();
    } catch (error) { console.error("[Lucy Lock] Could not sync restored appearance.", error); }
  }

  hasExtensionSettingsBridge(): boolean {
    return !!this.game.Player?.ExtensionSettings
      && typeof this.game.LZString?.compressToBase64 === "function"
      && typeof this.game.LZString?.decompressFromBase64 === "function"
      && typeof this.game.ServerPlayerExtensionSettingsSync === "function";
  }
}
