import { APP_NAME } from "../config.js";
import { hookGameFunctionIfAvailable, HookPriority } from "./ModHooks.js";
import { isLucyItem, markLucyItem, unmarkLucyItem } from "./LucyItemMarker.js";
import { BC_BASE_LOCK, LUCY_PADLOCK_ASSET } from "./LucyLockConstants.js";
export { isLucyItem, markLucyItem, unmarkLucyItem } from "./LucyItemMarker.js";
export { BC_BASE_LOCK, LUCY_PADLOCK_ASSET } from "./LucyLockConstants.js";

const iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><defs><linearGradient id="r" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ffc4df"/><stop offset="1" stop-color="#c23e83"/></linearGradient><linearGradient id="m" x2="0" y2="1"><stop stop-color="#fff0f7"/><stop offset="1" stop-color="#e879b1"/></linearGradient></defs><path d="M37 53V37a27 27 0 0 1 54 0v16" fill="none" stroke="url(#m)" stroke-width="12" stroke-linecap="round"/><rect x="19" y="49" width="90" height="68" rx="17" fill="url(#r)" stroke="#7c2756" stroke-width="4"/><path d="M64 67c-12-17-31 2-17 16l17 17 17-17c14-14-5-33-17-16Z" fill="#672044"/><circle cx="64" cy="82" r="4" fill="#ffeaf4"/></svg>`;
export const LUCY_PADLOCK_IMAGE = `data:image/svg+xml,${encodeURIComponent(iconSvg)}`;

export async function registerLucyPadlockAsset(timeoutMs = 60_000): Promise<void> {
  const game = globalThis as any;
  const started = Date.now();
  let group: any = null;
  let groupDefinition: any = null;
  while (Date.now() - started < timeoutMs) {
    group = game.AssetGroupGet?.("Female3DCG", "ItemMisc") ?? null;
    groupDefinition = game.AssetFemale3DCG?.find?.((entry: any) => entry.Group === "ItemMisc") ?? null;
    if (group && groupDefinition && typeof game.AssetAdd === "function"
      && game.AssetFemale3DCGExtended && typeof game.AssetGet === "function"
      && typeof game.InventoryAdd === "function") break;
    await new Promise(resolve => setTimeout(resolve, 250));
  }
  if (!group || !groupDefinition || typeof game.AssetAdd !== "function" || !game.AssetFemale3DCGExtended
    || typeof game.AssetGet !== "function" || typeof game.InventoryAdd !== "function") {
    throw new Error("The Bondage Club ItemMisc asset system did not become ready; Lucy Lock was not registered.");
  }
  if (!game.AssetGet("Female3DCG", "ItemMisc", LUCY_PADLOCK_ASSET)) {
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
  }
  game.InventoryAdd(game.Player, LUCY_PADLOCK_ASSET, "ItemMisc");
  installAssetDisplayHooks();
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
}

