import { APP_NAME } from "../config.js";
import { LUCY_PADLOCK_IMAGE } from "../platform/LucyAsset.js";
import type { LucyLockPanel } from "./panel.js";

let registered = false;

/** Native Bondage Club Extensions registration; the opened screen is a full-screen DOM workspace. */
export function registerSettingsMenu(panel: LucyLockPanel): boolean {
  if (registered) return true;
  const register = (globalThis as any).PreferenceRegisterExtensionSetting;
  if (typeof register !== "function") return false;

  register.call(globalThis, {
    Identifier: "LUCY_LOCK",
    ButtonText: `${APP_NAME} Settings`,
    Image: LUCY_PADLOCK_IMAGE,
    load: () => panel.openFromExtensions(),
    // All screen widgets are DOM-driven; they handle their own click events.
    run: () => panel.run(),
    click: () => undefined,
    resize: () => panel.refresh(),
    unload: () => panel.unmount(),
    // Match Divine's screen flow: the screen's Back button calls
    // PreferenceSubscreenExtensionsClear() before returning to the list.
    exit: () => false
  });
  registered = true;
  return true;
}
