import { APP_NAME } from "../config.js";
import { LUCY_PADLOCK_IMAGE } from "../platform/LucyAsset.js";
import type { LucyLockPanel } from "./panel.js";

let registered = false;

/** Mirrors Divine Padlock's native Bondage Club Preferences > Extensions registration. */
export function registerSettingsMenu(panel: LucyLockPanel): boolean {
  if (registered) return true;
  const register = (globalThis as any).PreferenceRegisterExtensionSetting;
  if (typeof register !== "function") return false;

  register.call(globalThis, {
    Identifier: "LUCY_LOCK",
    ButtonText: `${APP_NAME} Settings`,
    Image: LUCY_PADLOCK_IMAGE,
    load: () => panel.mount(true),
    // BC calls run repeatedly while this preference screen is open. The panel
    // is DOM-driven, so repainting every frame would reset focused inputs.
    run: () => undefined,
    // The panel handles its own Shadow DOM clicks.
    click: () => undefined,
    resize: () => panel.refresh(),
    unload: () => panel.minimize(),
    exit: () => false
  });
  registered = true;
  return true;
}
