import { APP_NAME } from "../config.js";
import lucyLockImage from "../../assets/lucy-lock.svg";
import { hookGameFunctionIfAvailable, HookPriority } from "./ModHooks.js";
import { isLucyItem, markLucyItem, unmarkLucyItem } from "./LucyItemMarker.js";
import { BC_BASE_LOCK, LUCY_PADLOCK_ASSET } from "./LucyLockConstants.js";
export { isLucyItem, markLucyItem, unmarkLucyItem } from "./LucyItemMarker.js";
export { BC_BASE_LOCK, LUCY_PADLOCK_ASSET } from "./LucyLockConstants.js";

export const LUCY_PADLOCK_IMAGE: string = lucyLockImage;

function applyLucyPadlockDescription(): void {
  const game = globalThis as any;
  const asset = game.AssetGet?.("Female3DCG", "ItemMisc", LUCY_PADLOCK_ASSET);
  try {
    if (asset) asset.Description = APP_NAME;
  } catch (error) {
    console.warn("[Lucy Lock] Could not set the custom padlock display name.", error);
  }
}

export async function registerLucyPadlockAsset(timeoutMs = 60_000): Promise<void> {
  const game = globalThis as any;
  const started = Date.now();
  let group: any = null;
  let groupDefinition: any = null;
  while (Date.now() - started < timeoutMs) {
    group = game.AssetGroupGet?.("Female3DCG", "ItemMisc") ?? null;
    groupDefinition = game.AssetFemale3DCG?.find?.((entry: any) => entry.Group === "ItemMisc") ?? null;
    if (group && groupDefinition && typeof game.AssetAdd === "function"
      && typeof game.AssetFemale3DCGExtended === "object" && game.AssetFemale3DCGExtended !== null
      && typeof game.AssetGet === "function") break;
    await new Promise(resolve => setTimeout(resolve, 250));
  }
  if (!group || !groupDefinition || typeof game.AssetAdd !== "function"
    || typeof game.AssetFemale3DCGExtended !== "object" || game.AssetFemale3DCGExtended === null
    || typeof game.AssetGet !== "function") {
    throw new Error("The Bondage Club ItemMisc asset system did not become ready; Lucy Lock was not registered.");
  }

  let asset = game.AssetGet("Female3DCG", "ItemMisc", LUCY_PADLOCK_ASSET);
  if (!asset) {
    // R134 signature: AssetAdd(Group, AssetDef, ExtendedConfig, GroupDef).
    game.AssetAdd(group, {
      Name: LUCY_PADLOCK_ASSET,
      Effect: [],
      Extended: true,
      IsLock: true,
      Time: 10,
      Value: 70,
      Wear: false,
      RemoveTime: 1000,
      DynamicDescription: () => APP_NAME
    }, game.AssetFemale3DCGExtended, groupDefinition);
    // AssetAdd returning without throwing is not proof the game accepted it.
    asset = game.AssetGet("Female3DCG", "ItemMisc", LUCY_PADLOCK_ASSET);
  }
  if (!asset) {
    throw new Error("Bondage Club did not register the LucyLock ItemMisc asset after AssetAdd.");
  }

  applyLucyPadlockDescription();
  hookGameFunctionIfAvailable("AssetBuildDescription", HookPriority.OBSERVE, (args, next) => {
    const result = next(args);
    applyLucyPadlockDescription();
    return result;
  });

  installAssetDisplayHooks();
  // Divine registers the asset, then adds it to the player's ItemMisc inventory.
  // This second step is what exposes the synthetic lock in BC's padlock picker.
  if (!game.Player || typeof game.InventoryAdd !== "function") {
    throw new Error("Bondage Club's ItemMisc inventory API is unavailable; Lucy Lock cannot appear in the padlock picker.");
  }
  game.InventoryAdd(game.Player, LUCY_PADLOCK_ASSET, "ItemMisc");
  console.info("[Lucy Lock] LucyLock registered and added to the ItemMisc padlock inventory.");
}

function installAssetDisplayHooks(): void {
  hookGameFunctionIfAvailable("ElementButton.CreateForAsset", HookPriority.OBSERVE, (args, next) => {
    const asset = args[1] && "Asset" in args[1] ? args[1].Asset : args[1];
    if (asset?.Name === LUCY_PADLOCK_ASSET) {
      args[4] ??= {};
      args[4].image = LUCY_PADLOCK_IMAGE;
    }
    return next(args);
  });
  hookGameFunctionIfAvailable("DrawImageResize", HookPriority.ADD_BEHAVIOR, (args, next) => {
    if (args[0] === `Assets/Female3DCG/ItemMisc/Preview/${LUCY_PADLOCK_ASSET}.png`) args[0] = LUCY_PADLOCK_IMAGE;
    return next(args);
  });
  hookGameFunctionIfAvailable("DrawPreviewIcons", HookPriority.ADD_BEHAVIOR, (args, next) => {
    if (Array.isArray(args[0])) args[0] = args[0].map((icon: any) => typeof icon === "string" ? icon : icon?.name).filter(Boolean);
    return next(args);
  });

  // Divine replaces the missing asset preview icon and tooltip entry directly.
  hookGameFunctionIfAvailable("ElementButton._ParseIcons", HookPriority.ADD_BEHAVIOR, (args, next) => {
    const result = next(args) as { iconGrid?: HTMLElement; tooltip?: [HTMLElement, HTMLElement] } | null;
    if (!result) return result as never;
    for (const img of result.iconGrid?.querySelectorAll(`img[data-name="${LUCY_PADLOCK_ASSET}"]`) ?? []) {
      if (img instanceof HTMLImageElement && img.src !== LUCY_PADLOCK_IMAGE) img.src = LUCY_PADLOCK_IMAGE;
    }
    const tooltipEntry = result.tooltip?.[1]?.querySelector(`[id$="-icon-li-${LUCY_PADLOCK_ASSET}"]`);
    if (tooltipEntry instanceof HTMLElement) {
      tooltipEntry.style.backgroundImage = `url("${LUCY_PADLOCK_IMAGE}")`;
      tooltipEntry.textContent = APP_NAME;
    }
    return result as never;
  });
}
