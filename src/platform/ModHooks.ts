import bcModSdk from "bondage-club-mod-sdk";
import { APP_VERSION } from "../config.js";

type Hook = (args: any[], next: (args: any[]) => any) => any;

export const HookPriority = Object.freeze({
  OBSERVE: 0,
  ADD_BEHAVIOR: 1,
  MODIFY_BEHAVIOR: 5,
  OVERRIDE_BEHAVIOR: 10,
  TOP: 100
});

let modApi: ReturnType<typeof bcModSdk.registerMod> | null = null;

export function registerLucyMod(): void {
  if (modApi) return;
  modApi = bcModSdk.registerMod({
    name: "LucyLock",
    fullName: "Lucy Lock",
    version: APP_VERSION,
    repository: "https://github.com/AliciaxxBC/lucylock"
  }, { allowReplace: true });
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
