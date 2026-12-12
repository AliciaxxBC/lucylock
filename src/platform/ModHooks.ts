import bcModSdkImport from "bondage-club-mod-sdk";
import { APP_VERSION } from "../config.js";

type ModSdkGlobalApi = typeof bcModSdkImport;
type Hook = (args: any[], next: (args: any[]) => any) => any;

/** The SDK is CommonJS; the bundled import may expose its API under default. */
function resolveSdk(imported: unknown): ModSdkGlobalApi {
  const candidate = imported as Partial<ModSdkGlobalApi> & { default?: ModSdkGlobalApi };
  if (typeof candidate?.registerMod === "function") return candidate as ModSdkGlobalApi;
  if (typeof candidate?.default?.registerMod === "function") return candidate.default;
  throw new Error("bondage-club-mod-sdk could not be loaded");
}

const bcModSdk = resolveSdk(bcModSdkImport);

export const HookPriority = Object.freeze({
  OBSERVE: 0,
  ADD_BEHAVIOR: 1,
  MODIFY_BEHAVIOR: 5,
  OVERRIDE_BEHAVIOR: 10,
  TOP: 100
});

let modApi: ReturnType<typeof bcModSdk.registerMod> | null = null;

/** Idempotent so boot can register before login and integration can safely call again. */
export function registerLucyMod(): void {
  if (modApi) return;
  modApi = bcModSdk.registerMod({
    name: "Lucy Lock",
    fullName: "Lucy Lock",
    version: APP_VERSION,
    repository: "https://github.com/AliciaxxBC/lucylock"
  });
  // The SDK exposes metadata through getModsInfo(); it does not supply an Installed Mods UI.
  if (!bcModSdk.getModsInfo().some(mod => mod.name === "Lucy Lock" && mod.version === APP_VERSION)) {
    modApi.unload();
    modApi = null;
    throw new Error("Bondage Club Mod SDK did not retain Lucy Lock in getModsInfo().");
  }
}

export function hookGameFunction(name: string, priority: number, callback: Hook): () => void {
  if (!modApi) throw new Error("Lucy Lock must register with the Bondage Club Mod SDK before installing hooks.");
  return modApi.hookFunction(name, priority, callback);
}

export function hookGameFunctionIfAvailable(name: string, priority: number, callback: Hook): boolean {
  const current = name.split(".").reduce<any>((value, key) => value?.[key], globalThis as any);
  if (typeof current !== "function") return false;
  try {
    hookGameFunction(name, priority, callback);
    return true;
  } catch (error) {
    console.warn(`[Lucy Lock] Optional Bondage Club hook ${name} is unavailable.`, error);
    return false;
  }
}

/** Unloads Lucy Lock's SDK registration and all hooks when its runtime stops. */
export function unloadLucyMod(): void {
  const current = modApi;
  modApi = null;
  try { current?.unload(); }
  catch (error) { console.warn("[Lucy Lock] Mod SDK unload reported an error.", error); }
}
