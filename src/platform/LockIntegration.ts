import { blockedLucyCommand } from "../core/commands.js";
import { isValidMemberNumber } from "../core/permissions.js";
import type { CreateLockInput, LockRecord, MemberNumber } from "../core/types.js";
import type { PadlockFeature } from "../features/padlock/index.js";
import { BondageClubAdapter } from "./BondageClubAdapter.js";
import { HiddenMessaging } from "./HiddenMessaging.js";
import { LockNetwork } from "./LockNetwork.js";
import { BC_BASE_LOCK, isLucyItem, LUCY_PADLOCK_ASSET, markLucyItem, registerLucyPadlockAsset, unmarkLucyItem } from "./LucyAsset.js";
import { hookGameFunction, hookGameFunctionIfAvailable, HookPriority, registerLucyMod, unloadLucyMod } from "./ModHooks.js";

interface PendingApply { group: string; keyholder: number; }
interface TamperWindow { repairs: number[]; cooldownUntil: number; }

const WATCHDOG_INTERVAL_MS = 2_000;
const WATCHDOG_GRACE_MS = 1_800;
const WATCHDOG_WINDOW_MS = 60_000;
const WATCHDOG_MAX_REPAIRS = 3;
const WATCHDOG_COOLDOWN_MS = 30_000;
const SELF_SYNC_SUPPRESSION_MS = 2_500;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function validMember(value: unknown): value is number {
  return Number.isSafeInteger(value) && Number(value) > 0;
}

/** Bondage Club hooks, item reconciliation, room permissions and live handoff requests. */
export class LockIntegration {
  readonly network: LockNetwork;
  private readonly messaging: HiddenMessaging;
  private pendingApply: PendingApply | null = null;
  private internalDepth = 0;
  private serverSyncDepth = 0;
  private safewordDepth = 0;
  private selfSyncSuppressionUntil = 0;
  private watchdog: ReturnType<typeof setInterval> | null = null;
  private heartbeat: ReturnType<typeof setInterval> | null = null;
  private readonly tamperedSince = new Map<string, number>();
  private readonly repairWindows = new Map<string, TamperWindow>();
  private readonly lastTamperNotice = new Map<string, number>();
  private readonly statusListeners = new Set<(message: string) => void>();
  private readonly packetUnsubscribers: Array<() => void> = [];
  private lastStatus = "";
  private started = false;

  constructor(
    private readonly feature: PadlockFeature,
    private readonly adapter: BondageClubAdapter,
    messaging: HiddenMessaging = new HiddenMessaging()
  ) {
    this.messaging = messaging;
    this.network = new LockNetwork(messaging, () => this.feature.listLocks(), () => this.adapter.playerMemberNumber());
  }

  isReady(): boolean { return this.started; }

  subscribeStatus(listener: (message: string) => void): () => void {
    this.statusListeners.add(listener);
    return () => this.statusListeners.delete(listener);
  }

  getLastStatus(): string { return this.lastStatus; }

  async start(): Promise<() => void> {
    if (this.started) return () => this.stop();
    await this.adapter.waitForPlayer();
    const game = globalThis as any;
    for (const [name, value] of [
      ["InventoryLock", game.InventoryLock],
      ["InventoryUnlock", game.InventoryUnlock],
      ["InventoryGet", game.InventoryGet],
      ["InventoryAdd", game.InventoryAdd],
      ["AssetAdd", game.AssetAdd],
      ["AssetGroupGet", game.AssetGroupGet],
      ["ItemPropertiesCompress", game.ItemPropertiesCompress],
      ["ItemPropertiesDecompress", game.ItemPropertiesDecompress],
      ["ValidationSanitizeLock", game.ValidationSanitizeLock],
      ["ValidationSanitizeProperties", game.ValidationSanitizeProperties],
      ["InventoryIsPermissionBlocked", game.InventoryIsPermissionBlocked],
      ["ServerBundledItemToAppearanceItem", game.ServerBundledItemToAppearanceItem],
      ["ChatRoomRegisterMessageHandler", game.ChatRoomRegisterMessageHandler],
      ["ChatRoomSync", game.ChatRoomSync],
      ["ServerSend", game.ServerSend],
      ["CommandExecute", game.CommandExecute],
      ["ChatRoomSafewordRevert", game.ChatRoomSafewordRevert],
      ["ChatRoomSafewordRelease", game.ChatRoomSafewordRelease]
    ] as const) {
      if (typeof value !== "function") throw new Error(`Bondage Club API ${name} is unavailable.`);
    }

    if (typeof game.InventoryRemoveItems !== "function" && typeof game.InventoryRemove !== "function") {
      throw new Error("Bondage Club item-removal APIs are unavailable; Lucy Lock cannot install its removal guard.");
    }

    registerLucyMod();
    try {
      await registerLucyPadlockAsset();
      this.installHooks();
      this.network.start();
      this.installNetworkHandlers();

      // Recover an interrupted apply before discarding stale drafts. If the
      // item was physically locked before the browser closed, preserve and
      // activate its record rather than leaving an untracked native lock.
      await this.recoverInterruptedDrafts();

      this.started = true;
      // Startup/room-sync reconciliation uses the wearer-held item snapshot.
      await this.reconcileLocal(null, true);
      this.network.publishLocal();
      this.watchdog = setInterval(() => { void this.watchInventory(); }, WATCHDOG_INTERVAL_MS);
      this.heartbeat = setInterval(() => this.network.publishLocal(), 15_000);
      hookGameFunction("ChatRoomSync", HookPriority.OBSERVE, (args, next) => {
        const result = this.runServerSync(() => next(args));
        return Promise.resolve(result).then(async value => {
          await this.reconcileLocal(null, true);
          this.network.publishLocal();
          return value;
        });
      });
      this.setStatus("Bondage Club integration is active. Inventory lock checks and room messaging are running.");
      return () => this.stop();
    } catch (error) {
      this.stop();
      throw error;
    }
  }

  stop(): void {
    if (this.watchdog) clearInterval(this.watchdog);
    if (this.heartbeat) clearInterval(this.heartbeat);
    this.watchdog = null;
    this.heartbeat = null;
    for (const unsubscribe of this.packetUnsubscribers.splice(0)) unsubscribe();
    this.network.stop();
    unloadLucyMod();
    this.started = false;
  }

  async createLock(group: string, keyholder: number): Promise<LockRecord> {
    if (!this.started) throw new Error("Lucy Lock's Bondage Club integration is not ready yet.");
    if (this.pendingApply) throw new Error("Another Lucy Lock application is already in progress.");
    const wearer = this.adapter.playerMemberNumber();
    const owner = this.adapter.ownerMemberNumber();
    if (!wearer) throw new Error("Bondage Club did not provide the current member number.");
    if (!isValidMemberNumber(keyholder) || keyholder === wearer) throw new Error("Choose another valid member number as the sole keyholder.");
    if (owner !== null && keyholder === owner) throw new Error("The Bondage Club owner cannot be assigned the Lucy Lock key.");
    if (this.feature.listLocks().some(record => record.itemGroup === group && record.status !== "released")) {
      throw new Error("A Lucy Lock record already exists for that body slot.");
    }

    const snapshot = this.adapter.snapshotItem(group);
    const input: CreateLockInput = {
      wearerMemberNumber: wearer,
      ownerMemberNumber: owner,
      itemGroup: group,
      itemName: snapshot.name,
      appliedBy: wearer,
      soleKeyholder: keyholder,
      itemSnapshot: snapshot
    };
    const draft = await this.feature.createDraft(input);
    this.pendingApply = { group, keyholder };
    try {
      this.adapter.applyLucyLock(group, keyholder);
      this.selfSyncSuppressionUntil = Date.now() + SELF_SYNC_SUPPRESSION_MS;
      const lockedSnapshot = this.adapter.snapshotLockedItem(group);
      await this.feature.updateDraftSnapshot(draft.id, wearer, lockedSnapshot);
      const applied = this.feature.getLock(draft.id);
      const integrity = applied ? this.adapter.inspectLock(applied) : { available: false, intact: false };
      if (!applied || !integrity.available || !integrity.intact) throw new Error("Lucy Lock could not verify the newly applied padlock.");
      const active = await this.feature.activate(draft.id, wearer);
      this.network.publishLocal();
      return active;
    } catch (error) {
      let rollbackSucceeded = false;
      try {
        rollbackSucceeded = this.runInternal(() => {
          const beforeRead = this.adapter.readSlot(group);
          if (!beforeRead.ok) return false;
          const item = beforeRead.item;
          if (item?.Property?.LockedBy === BC_BASE_LOCK && item.Property?.LucyLock === true) {
            (globalThis as any).InventoryUnlock((globalThis as any).Player, group);
          }
          const afterRead = this.adapter.readSlot(group);
          if (!afterRead.ok) return false;
          const after = afterRead.item;
          if (after?.Property?.LockedBy || after?.Property?.LucyLock) return false;
          if (after) unmarkLucyItem(after);
          return true;
        });
      } catch { rollbackSucceeded = false; }

      if (rollbackSucceeded) {
        await this.feature.discardDraft(draft.id, wearer);
      } else {
        // If the game refuses rollback, keep a recoverable record and attempt
        // to promote it to active instead of deleting its only reference.
        let recovered = false;
        let recoveryError: unknown = null;
        try {
          const lockedSnapshot = this.adapter.snapshotLockedItem(group);
          await this.feature.updateDraftSnapshot(draft.id, wearer, lockedSnapshot);
          await this.feature.activate(draft.id, wearer);
          this.network.publishLocal();
          recovered = true;
        } catch (failure) { recoveryError = failure; }
        if (recovered) {
          const message = `${error instanceof Error ? error.message : String(error)} The lock remains applied and has been retained in Lucy's registry because Bondage Club refused rollback.`;
          this.setStatus(message);
          throw new Error(message);
        }
        this.setStatus("Critical: Lucy Lock could not roll back or register an interrupted application. The draft was preserved for recovery; do not remove the item manually.");
        throw new Error(`${error instanceof Error ? error.message : String(error)} Rollback and draft recovery both failed: ${recoveryError instanceof Error ? recoveryError.message : String(recoveryError)}`);
      }
      throw error;
    } finally {
      this.pendingApply = null;
    }
  }

  private async recoverInterruptedDrafts(): Promise<void> {
    const wearer = this.adapter.playerMemberNumber();
    if (!wearer) throw new Error("Cannot recover Lucy Lock drafts without a valid player identity.");
    for (const draft of this.feature.listLocks()) {
      if (draft.status !== "draft") continue;
      const read = this.adapter.readSlot(draft.itemGroup);
      if (!read.ok) {
        this.setStatus(`A Lucy Lock draft on ${draft.itemGroup} could not be inspected yet; it was preserved for a later recovery attempt.`);
        continue;
      }
      const item = read.item;
      const looksApplied = !!item && item.Asset?.Name === draft.itemName
        && item.Property?.LockedBy === BC_BASE_LOCK
        && item.Property?.LucyLock === true
        && item.Property?.LockMemberNumber === draft.soleKeyholder;
      if (!looksApplied) {
        await this.feature.discardDraft(draft.id, wearer);
        continue;
      }
      try {
        const snapshot = this.adapter.snapshotLockedItem(draft.itemGroup);
        await this.feature.updateDraftSnapshot(draft.id, wearer, snapshot);
        await this.feature.activate(draft.id, wearer);
        this.setStatus(`Recovered an interrupted Lucy Lock application on ${draft.itemGroup}.`);
      } catch (error) {
        // Leave the draft intact. Deleting it would orphan an item that is
        // still natively locked. Startup reconciliation will retry next load.
        console.error("[Lucy Lock] Could not recover an interrupted application.", error);
        this.setStatus(`A Lucy Lock draft on ${draft.itemGroup} still needs recovery; its record was preserved.`);
      }
    }
  }

  requestUnlock(record: { id: string; wearerMemberNumber: number; soleKeyholder: number; ownerMemberNumber: number | null }): boolean {
    const me = this.adapter.playerMemberNumber();
    if (!me || me !== record.soleKeyholder || me === record.ownerMemberNumber || me === record.wearerMemberNumber) return false;
    const wearer = ((globalThis as any).ChatRoomCharacter ?? []).find((character: any) => character?.MemberNumber === record.wearerMemberNumber);
    if (wearer && this.isOwnerOfTarget(me, wearer)) return false;
    const sent = this.messaging.send("unlock:request", { lockId: record.id }, record.wearerMemberNumber);
    if (sent) this.setStatus(`Unlock request sent to ${record.wearerMemberNumber}; waiting for the wearer's client to confirm it.`);
    return sent;
  }

  updateRemoteManager(record: import("./LockNetwork.js").PublicLockRecord, manager: number, enabled: boolean): boolean {
    const me = this.adapter.playerMemberNumber();
    const wearer = ((globalThis as any).ChatRoomCharacter ?? []).find((character: any) => character?.MemberNumber === record.wearerMemberNumber);
    const currentOwner = this.adapter.ownerMemberNumber();
    if (!me || (wearer && this.isOwnerOfTarget(me, wearer)) || manager === record.ownerMemberNumber
      || manager === currentOwner || manager === wearer?.Ownership?.MemberNumber) return false;
    const sent = this.network.updateManager(record, manager, enabled);
    if (sent) this.setStatus(`Manager access update sent for ${manager}.`);
    return sent;
  }

  offerHandoff(record: import("./LockNetwork.js").PublicLockRecord, target: number): boolean {
    const me = this.adapter.playerMemberNumber();
    const wearer = ((globalThis as any).ChatRoomCharacter ?? []).find((character: any) => character?.MemberNumber === record.wearerMemberNumber);
    if (!me || (wearer && this.isOwnerOfTarget(me, wearer))) return false;
    const sent = this.network.requestHandoff(record, target);
    if (sent) this.setStatus(`Handoff invitation sent to ${target}. The current key remains active until acceptance.`);
    return sent;
  }

  private installHooks(): void {
    // These are essential protections, not optional UI polish. Register the
    // official safeword bypass before the command/removal guards so every
    // native BC safeword path is guaranteed to reach the original game code.
    this.installSafewordHooks();
    this.installCommandGuard();
    this.installLockHooks();
    this.installAppearanceHooks();
    this.installPacketGuards();
    this.installReleaseGuards();
  }

  private installLockHooks(): void {
    hookGameFunction("InventoryLock", HookPriority.ADD_BEHAVIOR, (args, next) => {
      const [target, itemOrGroup, lock] = args;
      const lockName = typeof lock === "string" ? lock : lock?.Asset?.Name;
      if (lockName !== LUCY_PADLOCK_ASSET) return next(args);
      const group = typeof itemOrGroup === "string" ? itemOrGroup : itemOrGroup?.Asset?.Group?.Name;
      if (!target?.IsPlayer?.() || !this.pendingApply || this.pendingApply.group !== group) return undefined;
      args[2] = BC_BASE_LOCK;
      args[3] = this.pendingApply.keyholder;
      const result = next(args);
      const item = this.adapter.getSlot(group);
      if (item) {
        item.Property ??= {};
        item.Property.LockMemberNumber = this.pendingApply.keyholder;
        markLucyItem(item);
      }
      return result;
    });

    hookGameFunction("InventoryIsPermissionBlocked", HookPriority.ADD_BEHAVIOR, (args, next) => {
      const [target, assetName] = args;
      if (assetName === LUCY_PADLOCK_ASSET) {
        return !target?.IsPlayer?.() || !this.pendingApply;
      }
      return next(args);
    });

    hookGameFunction("DialogCanUnlock", HookPriority.OVERRIDE_BEHAVIOR, (args, next) => {
      const [target, item] = args;
      const group = item?.Asset?.Group?.Name ?? target?.FocusGroup?.Name;
      const record = this.recordFor(target, group);
      if (!record) return next(args);
      return this.canUnlockAsCurrentPlayer(target, record);
    });

    hookGameFunction("InventoryUnlock", HookPriority.OVERRIDE_BEHAVIOR, (args, next) => {
      const [target, itemOrGroup] = args;
      const group = typeof itemOrGroup === "string" ? itemOrGroup : itemOrGroup?.Asset?.Group?.Name;
      const record = this.recordFor(target, group);
      if (!record) return next(args);
      if (this.safewordDepth > 0) return next(args);
      if (this.internalDepth > 0 || this.serverSyncDepth > 0) {
        const internalResult = next(args);
        const internalItem = typeof itemOrGroup === "string" ? target && (globalThis as any).InventoryGet?.(target, itemOrGroup) : itemOrGroup;
        if (internalItem && !internalItem.Property?.LockedBy) unmarkLucyItem(internalItem);
        return internalResult;
      }
      if (!this.canUnlockAsCurrentPlayer(target, record)) {
        const actor = this.adapter.playerMemberNumber();
        if (target?.IsPlayer?.() && actor) void this.feature.recordDeniedUnlock(record.id, actor, "InventoryUnlock rejected");
        return undefined;
      }
      const result = next(args);
      if (!target?.IsPlayer?.()) {
        const item = typeof itemOrGroup === "string" ? target && (globalThis as any).InventoryGet?.(target, itemOrGroup) : itemOrGroup;
        if (item && !item.Property?.LockedBy) unmarkLucyItem(item);
      }
      return result;
    });

    hookGameFunctionIfAvailable("DialogCanInspectLock", HookPriority.ADD_BEHAVIOR, (args, next) => {
      const [item] = args;
      if (isLucyItem(item)) return true;
      return next(args);
    });

    hookGameFunctionIfAvailable("DialogGetLockIcon", HookPriority.ADD_BEHAVIOR, (args, next) => {
      const [item] = args;
      const hasLock = (globalThis as any).InventoryItemHasEffect?.(item, "Lock");
      if (hasLock && isLucyItem(item)) return [LUCY_PADLOCK_ASSET];
      return next(args);
    });
  }

  private installAppearanceHooks(): void {
    hookGameFunction("ItemPropertiesCompress", HookPriority.ADD_BEHAVIOR, (args, next) => {
      const result = next(args);
      if (result && isRecord(result) && isLucyItem(args[0])) result.LucyLock = true;
      return result;
    });

    hookGameFunction("ItemPropertiesDecompress", HookPriority.ADD_BEHAVIOR, (args, next) => {
      const [item, properties] = args;
      const result = next(args);
      if (item?.Property && item.Property.LockedBy === BC_BASE_LOCK && isRecord(properties) && properties.LucyLock === true) markLucyItem(item);
      return result;
    });

    hookGameFunction("ServerAppearanceLoadFromBundle", HookPriority.OVERRIDE_BEHAVIOR, (args, next) => {
      const [target, , bundle] = args;
      if (this.internalDepth > 0 || this.safewordDepth > 0 || !target || !Array.isArray(bundle)) return next(args);
      const records = this.recordsForCharacter(target);
      if (records.length > 0 && !this.bundlePreservesRecords(bundle, records)) {
        this.noteTamper("Incoming appearance bundle omitted or altered a Lucy-locked item.", records[0]?.id);
        return false;
      }
      return next(args);
    });

    hookGameFunction("ChatRoomSyncItem", HookPriority.OBSERVE, (args, next) => {
      const data = args[0];
      const isPlayer = data?.Item?.Target === this.adapter.playerMemberNumber();
      const source = data?.Source;
      const result = this.runServerSync(() => next(args));
      if (isPlayer && this.internalDepth === 0 && !this.isSelfSyncSuppressed()) void this.onAppearanceChanged(validMember(source) ? source : null);
      return result;
    });

    hookGameFunctionIfAvailable("ChatRoomSyncSingle", HookPriority.OBSERVE, (args, next) => {
      const data = args[0];
      const isPlayer = data?.Character?.MemberNumber === this.adapter.playerMemberNumber();
      const source = data?.SourceMemberNumber;
      const result = this.runServerSync(() => next(args));
      if (isPlayer && this.internalDepth === 0 && !this.isSelfSyncSuppressed()) void this.onAppearanceChanged(validMember(source) ? source : null);
      return result;
    });

    hookGameFunction("ChatRoomCharacterItemUpdate", HookPriority.ADD_BEHAVIOR, (args, next) => {
      const result = next(args);
      if (args[0]?.IsPlayer?.() && this.internalDepth === 0 && !this.isSelfSyncSuppressed()) void this.onAppearanceChanged(this.adapter.playerMemberNumber());
      return result;
    });

    hookGameFunction("ChatRoomCharacterUpdate", HookPriority.ADD_BEHAVIOR, (args, next) => {
      const result = next(args);
      if (args[0]?.IsPlayer?.() && this.internalDepth === 0 && !this.isSelfSyncSuppressed()) void this.onAppearanceChanged(this.adapter.playerMemberNumber());
      return result;
    });
  }

  private installPacketGuards(): void {
    const inventoryRemove = (args: any[], next: (args: any[]) => any) => {
      const target = args[0];
      const items = Array.isArray(args[1]) ? args[1] : [args[1]];
      const groups = items.map((item: any) => typeof item === "string" ? item : item?.Asset?.Group?.Name);
      if (this.internalDepth === 0 && this.serverSyncDepth === 0 && this.safewordDepth === 0 && groups.some((group: unknown) => this.recordFor(target, String(group)))) {
        const affected = groups.map((group: unknown) => this.recordFor(target, String(group))).find(Boolean);
        this.noteTamper("Inventory item removal was blocked for a Lucy-locked slot.", affected?.id);
        return [];
      }
      return next(args);
    };
    if (typeof (globalThis as any).InventoryRemoveItems === "function") {
      hookGameFunction("InventoryRemoveItems", HookPriority.OVERRIDE_BEHAVIOR, inventoryRemove);
    } else {
      hookGameFunctionIfAvailable("InventoryRemove", HookPriority.OVERRIDE_BEHAVIOR, inventoryRemove);
    }

    hookGameFunction("InventoryWear", HookPriority.OVERRIDE_BEHAVIOR, (args, next) => {
      const [target, , group] = args;
      if (this.internalDepth === 0 && this.serverSyncDepth === 0 && this.safewordDepth === 0 && this.recordFor(target, String(group))) {
        const affected = this.recordFor(target, String(group));
        this.noteTamper("Replacing a Lucy-locked item was blocked.", affected?.id);
        return this.adapter.getSlot(String(group));
      }
      return next(args);
    });

    hookGameFunction("ServerSend", HookPriority.OVERRIDE_BEHAVIOR, (args, next) => {
      const [command, data] = args;
      if (this.internalDepth > 0 || this.safewordDepth > 0 || !isRecord(data)) return next(args);
      const me = this.adapter.playerMemberNumber();
      if (command === "ChatRoomCharacterItemUpdate" && validMember(data.Target) && typeof data.Group === "string") {
        const target = data.Target === me
          ? (globalThis as any).Player
          : ((globalThis as any).ChatRoomCharacter ?? []).find((character: any) => character?.MemberNumber === data.Target);
        const record = this.recordFor(target, data.Group);
        if (record) {
          const property = isRecord(data.Property) ? data.Property : {};
          const remainsLocked = data.Name === record.itemName && property.LockedBy === BC_BASE_LOCK
            && property.LockMemberNumber === record.soleKeyholder && property.LucyLock === true;
          const actorIsSoleHolder = me === record.soleKeyholder && me !== record.wearerMemberNumber
            && me !== record.ownerMemberNumber && !this.isOwnerOfTarget(me!, target);
          const legitimateKeyUnlock = actorIsSoleHolder && data.Name === record.itemName
            && !property.LockedBy && !property.LockMemberNumber && property.LucyLock !== true
            && !(Array.isArray(property.Effect) && property.Effect.includes("Lock"));
          if (!remainsLocked && !legitimateKeyUnlock) {
            this.noteTamper("A direct item-update packet attempted to remove or alter a Lucy Lock.", record.id);
            return undefined;
          }
        }
      } else if (command === "ChatRoomCharacterUpdate" && typeof data.ID === "string" && Array.isArray(data.Appearance)) {
        const target = data.ID === (globalThis as any).Player?.CharacterID
          ? (globalThis as any).Player
          : ((globalThis as any).ChatRoomCharacter ?? []).find((character: any) => character?.CharacterID === data.ID);
        const records = this.recordsForCharacter(target);
        if (records.length > 0 && !this.bundleAllowsAuthorizedKeyUnlock(data.Appearance, records, me, target)) {
          this.noteTamper("A direct appearance packet attempted to remove or alter a Lucy Lock.", records[0]?.id);
          return undefined;
        }
      }
      return next(args);
    });
  }

  private installReleaseGuards(): void {
    for (const functionName of ["CharacterRelease", "CharacterReleaseTotal", "CharacterReleaseFromLock", "CharacterReleaseNoLock"]) {
      hookGameFunctionIfAvailable(functionName, HookPriority.OVERRIDE_BEHAVIOR, (args, next) => {
        const target = args[0];
        const records = this.recordsForCharacter(target);
        if (records.length > 0 && this.internalDepth === 0 && this.serverSyncDepth === 0 && this.safewordDepth === 0) {
          this.noteTamper(`The ${functionName} release path was blocked for a Lucy-locked character.`, records[0].id);
          return undefined;
        }
        return next(args);
      });
    }
  }

  private installCommandGuard(): void {
    hookGameFunction("CommandExecute", HookPriority.OVERRIDE_BEHAVIOR, (args, next) => {
      if (this.internalDepth > 0 || this.safewordDepth > 0) return next(args);
      const active = this.feature.listLocks().filter(record => record.status === "active" || record.status === "quarantined");
      const me = this.adapter.playerMemberNumber();
      const command = blockedLucyCommand(
        args[0],
        active.length > 0,
        me,
        token => this.resolveRoomTarget(token),
        () => {
          try { return (globalThis as any).ChatRoomCanLeave?.() === true; }
          catch { return false; }
        }
      );
      if (!command) return next(args);
      this.noteTamper(`Cheat command blocked: ${command}`, active[0]?.id);
      return false;
    });
  }

  /** The built-in BC safeword is deliberately never blocked by Lucy Lock. */
  private installSafewordHooks(): void {
    const functions = ["ChatRoomSafewordRevert", "ChatRoomSafewordRelease"];
    const installed = functions.map(name => hookGameFunctionIfAvailable(name, HookPriority.TOP, (args, next) =>
      this.runSafeword(() => next(args))
    ));
    if (installed.some(value => !value)) {
      throw new Error("Lucy Lock could not verify both official Bondage Club safeword hooks. Protection was not enabled, so the built-in safeword cannot be accidentally blocked.");
    }
  }

  private runSafeword<T>(action: () => T): T {
    this.safewordDepth++;
    let result: T;
    try { result = action(); }
    catch (error) {
      this.safewordDepth--;
      if (this.safewordDepth === 0) this.scheduleSafewordReconcile();
      throw error;
    }
    const finish = () => {
      this.safewordDepth = Math.max(0, this.safewordDepth - 1);
      if (this.safewordDepth === 0) this.scheduleSafewordReconcile();
    };
    if (result instanceof Promise) return result.finally(finish) as T;
    finish();
    return result;
  }

  private scheduleSafewordReconcile(): void {
    // BC's safeword updates inventory synchronously in R134. A short defer lets
    // its queued refresh finish before the lock registry is retired.
    window.setTimeout(() => { void this.releaseSafewordClearedLocks(); }, 100);
  }

  private async releaseSafewordClearedLocks(): Promise<void> {
    let changed = false;
    let saveFailed = false;
    for (const record of this.feature.listLocks()) {
      if (record.status !== "active" && record.status !== "quarantined") continue;
      const read = this.adapter.readSlot(record.itemGroup);
      if (!read.ok) {
        this.setStatus(`Safeword completed, but Lucy could not verify ${record.itemGroup}; its lock record was kept for recovery.`);
        continue;
      }
      const itemWasRemoved = read.item === null;
      const itemWasUnlocked = !itemWasRemoved && this.adapter.isLegitimateUnlock(record);
      if (!itemWasRemoved && !itemWasUnlocked) continue;
      try {
        const result = await this.feature.releaseForSafeword(record.id);
        this.tamperedSince.delete(record.id);
        changed = true;
        if (!result.persisted) saveFailed = true;
      } catch (error) {
        this.setStatus(`Safeword released ${record.itemGroup}, but saving its release failed: ${error instanceof Error ? error.message : String(error)}. The record was retained for recovery.`);
      }
    }
    if (changed) {
      this.adapter.pushAppearance();
      this.network.publishLocal();
      this.setStatus(saveFailed
        ? "Bondage Club safeword release was honoured for this session, but its saved state could not be updated. Check storage before refreshing."
        : "Bondage Club safeword release recorded. Lucy Lock did not restore those items.");
    }
  }

  private resolveRoomTarget(token: string): number | null {
    const value = token.trim();
    if (!value) return null;
    if (/^\d+$/.test(value)) {
      const member = Number(value);
      return validMember(member) ? member : null;
    }
    if (/^(self|me)$/i.test(value)) return this.adapter.playerMemberNumber();
    const characters = (globalThis as any).ChatRoomCharacter;
    if (!Array.isArray(characters)) return null;
    const target = characters.find((character: any) => {
      if (!character) return false;
      let nickname = "";
      try { nickname = typeof (globalThis as any).CharacterNickname === "function" ? (globalThis as any).CharacterNickname(character) : ""; }
      catch { /* use the character's own fields */ }
      return [character.Name, character.Nickname, nickname].some(name =>
        typeof name === "string" && name.localeCompare(value, undefined, { sensitivity: "accent" }) === 0
      );
    });
    return validMember(target?.MemberNumber) ? target.MemberNumber : null;
  }

  private installNetworkHandlers(): void {
    this.listen("handoff:offer", async (data, sender) => {
      const actor = sender?.MemberNumber;
      const target = data.targetMemberNumber;
      const record = typeof data.lockId === "string" ? this.feature.getLock(data.lockId) : null;
      if (!record || record.status !== "active" || !validMember(actor) || !validMember(target) || actor !== record.soleKeyholder
        || actor === record.wearerMemberNumber || actor === record.ownerMemberNumber || this.adapter.isCurrentOwner(actor)
        || target === record.wearerMemberNumber || target === this.adapter.ownerMemberNumber()) return;
      try {
        const integrity = this.adapter.inspectLock(record);
        if (!integrity.available || !integrity.intact) throw new Error("The locked item could not be verified as intact; it must be inspected/restored before handing over the key.");
        await this.feature.proposeHandoff(record.id, actor, target);
        this.network.publishLocal();
        this.messaging.send("action:result", { forMember: actor, action: "handoff", ok: true, message: "Handoff invitation recorded. The current key remains active until acceptance." }, actor);
      } catch (error) {
        this.messaging.send("action:result", { forMember: actor, action: "handoff", ok: false, message: error instanceof Error ? error.message : String(error) }, actor);
      }
    });

    this.listen("handoff:accept", async (data, sender) => {
      const actor = sender?.MemberNumber;
      const record = typeof data.lockId === "string" ? this.feature.getLock(data.lockId) : null;
      if (!record || record.status !== "active" || !validMember(actor) || typeof data.handoffId !== "string"
        || actor === this.adapter.ownerMemberNumber() || this.adapter.isCurrentOwner(actor)) return;
      if (actor !== record.pendingHandoff?.toMemberNumber) return;
      try {
        const integrity = this.adapter.inspectLock(record);
        if (!integrity.available || !integrity.intact) throw new Error("The locked item could not be verified as intact; handoff was not accepted.");
        this.selfSyncSuppressionUntil = Date.now() + SELF_SYNC_SUPPRESSION_MS;
        const nativeKeyUpdated = this.runInternal(() => this.adapter.updateLockKeyholder(record, actor, false));
        if (!nativeKeyUpdated) throw new Error("Bondage Club rejected the new keyholder. The handoff was not completed.");
        try {
          await this.feature.acceptHandoff(record.id, actor, data.handoffId);
        } catch (error) {
          // Storage/permission failure: roll the native BC lock back to the old holder.
          this.selfSyncSuppressionUntil = Date.now() + SELF_SYNC_SUPPRESSION_MS;
          const rolledBack = this.runInternal(() => this.adapter.updateLockKeyholder({ ...record, soleKeyholder: actor }, record.soleKeyholder, false));
          if (!rolledBack) this.setStatus("Critical: handoff state could not be committed or rolled back; inspect the lock before further use.");
          else this.adapter.pushAppearance();
          throw error;
        }
        this.adapter.pushAppearance();
        this.network.publishLocal();
        this.messaging.send("action:result", { forMember: actor, action: "handoff", ok: true, message: "You are now the sole keyholder." }, actor);
      } catch (error) {
        this.messaging.send("action:result", { forMember: actor, action: "handoff", ok: false, message: error instanceof Error ? error.message : String(error) }, actor);
      }
    });

    this.listen("handoff:cancel", async (data, sender) => {
      const actor = sender?.MemberNumber;
      const record = typeof data.lockId === "string" ? this.feature.getLock(data.lockId) : null;
      if (!record || !validMember(actor) || typeof data.handoffId !== "string" || actor !== record.soleKeyholder
        || actor === record.ownerMemberNumber || this.adapter.isCurrentOwner(actor)
        || actor !== record.pendingHandoff?.fromMemberNumber) return;
      try {
        await this.feature.cancelHandoff(record.id, actor);
        this.network.publishLocal();
      } catch (error) { console.warn("[Lucy Lock] Handoff cancellation rejected:", error); }
    });

    this.listen("manager:update", async (data, sender) => {
      const actor = sender?.MemberNumber;
      const record = typeof data.lockId === "string" ? this.feature.getLock(data.lockId) : null;
      if (!record || !validMember(actor) || !validMember(data.managerMemberNumber) || typeof data.enabled !== "boolean") return;
      if (actor === record.wearerMemberNumber || actor === record.ownerMemberNumber
        || actor === this.adapter.ownerMemberNumber() || this.adapter.isCurrentOwner(actor)
        || data.managerMemberNumber === record.wearerMemberNumber
        || data.managerMemberNumber === record.ownerMemberNumber
        || data.managerMemberNumber === this.adapter.ownerMemberNumber()) return;
      try {
        await this.feature.setManager(record.id, actor, data.managerMemberNumber, data.enabled);
        this.network.publishLocal();
        this.messaging.send("action:result", { forMember: actor, action: "manager", ok: true, message: "Manager permissions were updated." }, actor);
      } catch (error) {
        this.messaging.send("action:result", { forMember: actor, action: "manager", ok: false, message: error instanceof Error ? error.message : String(error) }, actor);
      }
    });

    this.listen("unlock:request", async (data, sender) => {
      const actor = sender?.MemberNumber;
      const record = typeof data.lockId === "string" ? this.feature.getLock(data.lockId) : null;
      if (!record || (record.status !== "active" && record.status !== "quarantined") || !validMember(actor)
        || actor === record.wearerMemberNumber || actor === record.ownerMemberNumber
        || actor !== record.soleKeyholder || this.adapter.isCurrentOwner(actor)
        || typeof sender?.CanInteract !== "function" || sender.CanInteract() !== true) return;
      try {
        const integrity = this.adapter.inspectLock(record);
        if (!integrity.available || !integrity.intact) throw new Error("The locked item could not be verified as intact; automatic restoration must complete before unlocking.");
        this.selfSyncSuppressionUntil = Date.now() + SELF_SYNC_SUPPRESSION_MS;
        this.runInternal(() => (globalThis as any).InventoryUnlock((globalThis as any).Player, record.itemGroup));
        const remaining = this.adapter.getSlot(record.itemGroup);
        if (remaining?.Property?.LockedBy || remaining?.Property?.LucyLock) throw new Error("Bondage Club did not confirm the unlock.");
        await this.feature.release(record.id, actor);
        this.adapter.pushAppearance();
        this.network.publishLocal();
        this.messaging.send("action:result", { forMember: actor, action: "unlock", ok: true, message: "Lucy Lock was unlocked successfully." }, actor);
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        this.messaging.send("action:result", { forMember: actor, action: "unlock", ok: false, message }, actor);
        this.setStatus(`Unlock request rejected: ${message}`);
      }
    });

    this.listen("action:result", (data, sender) => {
      const me = this.adapter.playerMemberNumber();
      if (!me || data.forMember !== me || !validMember(sender?.MemberNumber) || typeof data.ok !== "boolean"
        || typeof data.message !== "string") return;
      this.setStatus(data.message);
    });
  }

  private recordsForCharacter(target: any): any[] {
    if (!target) return [];
    if (target.IsPlayer?.()) return this.feature.listLocks().filter(record => record.status === "active" || record.status === "quarantined");
    const member = target.MemberNumber;
    return validMember(member) ? this.network.getRemoteLocks().filter(record => record.wearerMemberNumber === member) : [];
  }

  private recordFor(target: any, group: string | null | undefined): any | null {
    if (!target || !group) return null;
    if (target.IsPlayer?.()) return this.feature.listLocks().find(record => record.itemGroup === group
      && (record.status === "active" || record.status === "quarantined")) ?? null;
    const member = target.MemberNumber;
    return validMember(member) ? this.network.getRemoteLock(member, group) : null;
  }

  private canUnlockAsCurrentPlayer(target: any, record: any): boolean {
    const actor = this.adapter.playerMemberNumber();
    if (!actor || !record || actor === record.wearerMemberNumber || actor !== record.soleKeyholder
      || !this.adapter.playerCanInteract()) return false;
    const currentOwner = target?.IsPlayer?.()
      ? this.adapter.isCurrentOwner(actor)
      : this.isOwnerOfTarget(actor, target);
    if (currentOwner || actor === record.ownerMemberNumber) return false;
    return true;
  }

  private bundlePreservesRecords(bundle: any[], records: readonly any[]): boolean {
    for (const record of records) {
      if (record.status !== "active" && record.status !== "quarantined") continue;
      const item = bundle.find(entry => entry?.Group === record.itemGroup);
      if (!item || item.Name !== record.itemName || item.Property?.LockedBy !== BC_BASE_LOCK
        || item.Property?.LockMemberNumber !== record.soleKeyholder || item.Property?.LucyLock !== true) return false;
    }
    return true;
  }

  private bundleAllowsAuthorizedKeyUnlock(bundle: any[], records: readonly any[], actor: number | null, target: any): boolean {
    if (!actor) return false;
    for (const record of records) {
      if (record.status !== "active" && record.status !== "quarantined") continue;
      const item = bundle.find(entry => entry?.Group === record.itemGroup);
      if (item && item.Name === record.itemName && item.Property?.LockedBy === BC_BASE_LOCK
        && item.Property?.LockMemberNumber === record.soleKeyholder && item.Property?.LucyLock === true) continue;
      const authorisedHolder = actor === record.soleKeyholder && actor !== record.wearerMemberNumber
        && actor !== record.ownerMemberNumber && !this.isOwnerOfTarget(actor, target);
      const cleanUnlock = !!item && item.Name === record.itemName
        && !item.Property?.LockedBy && !item.Property?.LockMemberNumber && item.Property?.LucyLock !== true
        && !(Array.isArray(item.Property?.Effect) && item.Property.Effect.includes("Lock"));
      if (!authorisedHolder || !cleanUnlock) return false;
    }
    return true;
  }

  private bundlePreservesLucyLocks(bundle: any[]): boolean {
    const records = this.feature.listLocks().filter(record => record.status === "active" || record.status === "quarantined");
    return this.bundlePreservesRecords(bundle, records);
  }

  private async onAppearanceChanged(sourceMember: number | null): Promise<void> {
    for (const record of this.feature.listLocks()) {
      if (record.status !== "active" && record.status !== "quarantined") continue;
      const integrity = this.adapter.inspectLock(record);
      if (!integrity.available) continue;
      if (integrity.intact) {
        this.tamperedSince.delete(record.id);
        continue;
      }
      if (sourceMember !== null && sourceMember === record.soleKeyholder && !this.adapter.isCurrentOwner(sourceMember)
        && this.adapter.isLegitimateUnlock(record)) {
        try {
          await this.feature.release(record.id, sourceMember);
          this.tamperedSince.delete(record.id);
          this.network.publishLocal();
          continue;
        } catch { /* a failed permission check falls through to restoration */ }
      }
      if (!this.tamperedSince.has(record.id)) this.tamperedSince.set(record.id, Date.now());
    }
  }

  private async reconcileLocal(sourceMember: number | null, immediate: boolean): Promise<void> {
    await this.onAppearanceChanged(sourceMember);
    if (!immediate) return;
    for (const record of this.feature.listLocks()) {
      if (record.status !== "active" && record.status !== "quarantined") continue;
      const integrity = this.adapter.inspectLock(record);
      if (!integrity.available || integrity.intact) continue;
      await this.repairRecord(record, "Startup reconciliation found a missing or altered locked item.");
    }
  }

  private async watchInventory(): Promise<void> {
    if (this.internalDepth > 0 || this.isSelfSyncSuppressed()) return;
    const now = Date.now();
    for (const record of this.feature.listLocks()) {
      if (record.status !== "active" && record.status !== "quarantined") continue;
      const integrity = this.adapter.inspectLock(record);
      if (!integrity.available) continue;
      if (integrity.intact) {
        this.tamperedSince.delete(record.id);
        continue;
      }
      const since = this.tamperedSince.get(record.id);
      if (since === undefined) {
        this.tamperedSince.set(record.id, now);
        continue;
      }
      if (now - since >= WATCHDOG_GRACE_MS) await this.repairRecord(record, "Inventory watchdog detected a persistent item mismatch.");
    }
  }

  private async repairRecord(record: LockRecord, detail: string): Promise<void> {
    const now = Date.now();
    const window = this.repairWindows.get(record.id) ?? { repairs: [], cooldownUntil: 0 };
    window.repairs = window.repairs.filter(time => now - time <= WATCHDOG_WINDOW_MS);
    if (now < window.cooldownUntil || window.repairs.length >= WATCHDOG_MAX_REPAIRS) {
      window.cooldownUntil = Math.max(window.cooldownUntil, now + WATCHDOG_COOLDOWN_MS);
      this.repairWindows.set(record.id, window);
      await this.feature.recordTamper(record.id, `${detail} Repair cooldown active; no automatic overwrite performed.`, false, now);
      return;
    }
    window.repairs.push(now);
    this.repairWindows.set(record.id, window);
    try {
      this.selfSyncSuppressionUntil = Date.now() + SELF_SYNC_SUPPRESSION_MS;
      const repaired = this.runInternal(() => this.adapter.restoreLockedItem(record));
      if (!repaired) throw new Error("Saved item snapshot could not be rebuilt.");
      this.tamperedSince.delete(record.id);
      await this.feature.recordTamper(record.id, detail, true, now);
      this.network.publishLocal();
    } catch (error) {
      window.cooldownUntil = now + WATCHDOG_COOLDOWN_MS;
      this.repairWindows.set(record.id, window);
      await this.feature.recordTamper(record.id, `${detail} Restore failed: ${error instanceof Error ? error.message : String(error)}`, false, now);
    }
  }

  private noteTamper(detail: string, recordId?: string): void {
    const now = Date.now();
    const records = this.feature.listLocks().filter(record =>
      (record.status === "active" || record.status === "quarantined") && (!recordId || record.id === recordId)
    );
    for (const record of records) {
      const last = this.lastTamperNotice.get(record.id) ?? 0;
      if (now - last < 10_000) continue;
      this.lastTamperNotice.set(record.id, now);
      console.warn(`[Lucy Lock] ${detail}`);
      void this.feature.recordTamper(record.id, detail, false, now).catch(() => undefined);
    }
    this.setStatus(detail);
  }

  private listen(name: string, handler: (data: Record<string, unknown>, sender: any) => void | Promise<void>): void {
    this.packetUnsubscribers.push(this.messaging.on(name, handler));
  }

  private isOwnerOfTarget(member: number, target: any): boolean {
    try {
      if (typeof target?.IsOwnedByCharacter === "function") {
        const result = target.IsOwnedByCharacter((globalThis as any).Player);
        if (typeof result === "boolean") return result;
      }
    } catch { /* Older clients may only expose Ownership.MemberNumber. */ }
    return target?.Ownership?.MemberNumber === member;
  }

  private setStatus(message: string): void {
    this.lastStatus = message;
    for (const listener of [...this.statusListeners]) listener(message);
  }

  private isSelfSyncSuppressed(): boolean { return Date.now() < this.selfSyncSuppressionUntil; }

  private runServerSync<T>(action: () => T): T {
    this.serverSyncDepth++;
    let result: T;
    try { result = action(); }
    catch (error) { this.serverSyncDepth--; throw error; }
    if (result instanceof Promise) {
      return result.finally(() => { this.serverSyncDepth--; }) as T;
    }
    this.serverSyncDepth--;
    return result;
  }

  private runInternal<T>(action: () => T): T {
    this.internalDepth++;
    try { return action(); }
    finally { this.internalDepth--; }
  }
}
