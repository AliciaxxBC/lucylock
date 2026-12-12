import { APP_NAME, APP_VERSION } from "./config.js";
import { sha256Hex } from "./core/integrity.js";
import { FeatureRegistry } from "./features/FeatureRegistry.js";
import { PadlockFeature } from "./features/padlock/index.js";
import { BondageClubAdapter } from "./platform/BondageClubAdapter.js";
import { LockIntegration } from "./platform/LockIntegration.js";
import { registerLucyMod } from "./platform/ModHooks.js";
import { RuntimeManager } from "./runtime/RuntimeManager.js";
import { TamperMonitor } from "./runtime/TamperMonitor.js";
import { preferredStorage, StorageManager } from "./storage/StorageManager.js";
import { LucyLockPanel } from "./ui/panel.js";
import { registerSettingsMenu } from "./ui/settingsMenu.js";

const GUARD = Symbol.for("lucy-lock.runtime.v0.2.6");
type GuardedWindow = Window & { [key: symbol]: boolean };

const PREFERENCE_API_WAIT_MS = 15_000;

/** BC creates this registration API during preference bootstrap, which can lag DOMContentLoaded. */
async function waitForPreferenceRegistrationApi(timeoutMs = PREFERENCE_API_WAIT_MS): Promise<boolean> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (typeof (globalThis as any).PreferenceRegisterExtensionSetting === "function") return true;
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  return typeof (globalThis as any).PreferenceRegisterExtensionSetting === "function";
}

async function boot(): Promise<void> {
  const guarded = window as unknown as GuardedWindow;
  if (guarded[GUARD]) return;
  guarded[GUARD] = true;

  // Divine registers with the shared BC Mod SDK before waiting for login.
  // This is what makes Lucy visible in the pre-login Installed Mods list.
  try {
    registerLucyMod();
    console.info(`[${APP_NAME}] Registered with Bondage Club's Installed Mods registry.`);
  } catch (error) {
    console.error(`[${APP_NAME}] Could not register with the Bondage Club Mod SDK.`, error);
  }

  const adapter = new BondageClubAdapter();
  try {
    // Do not select the storage backend until BC has created Player.ExtensionSettings.
    await adapter.waitForPlayer();
  } catch (error) {
    console.error(`[${APP_NAME}] Player data did not become ready; Lucy Lock was not started.`, error);
    return;
  }

  const storage = new StorageManager(preferredStorage());
  const initial = storage.load();
  storage.save(initial);

  const runtime = new RuntimeManager();
  let monitor: TamperMonitor | null = null;
  const feature = new PadlockFeature(
    initial,
    state => storage.save(state),
    async () => { await monitor?.refreshBaseline(); }
  );
  const integration = new LockIntegration(feature, adapter);
  const features = new FeatureRegistry();

  // Feature modules register their own lifecycle entry points. Future add-ons
  // can be added without editing the runtime manager itself.
  features.register({
    id: "padlock-core",
    name: "Padlock Engine",
    description: "Lock registry, strict permissions, accepted handoffs and audit history.",
    start: () => () => undefined
  });

  monitor = new TamperMonitor({
    readFingerprint: async () => sha256Hex(storage.readRaw() ?? "<empty-storage>"),
    repairFromTrustedSnapshot: () => feature.restoreLastKnownGood(),
    onTamper: event => {
      console.warn(`[${APP_NAME}] Persistent-state mismatch detected.`, {
        repairAttempt: event.repairAttempt,
        detectedAt: event.detectedAt
      });
    },
    intervalMs: initial.settings.watchdogIntervalMs,
    maxRepairsPerWindow: initial.settings.maxRepairsPerWindow,
    repairWindowMs: initial.settings.repairWindowMs,
    cooldownMs: initial.settings.cooldownMs
  });

  for (const registeredFeature of features.list()) {
    runtime.register(registeredFeature.id, registeredFeature.start);
  }
  runtime.register("game-integration", () => integration.start());
  if (initial.settings.watchdogEnabled) {
    runtime.register("storage-integrity-watchdog", () => monitor!.start());
  }

  const panel = new LucyLockPanel(feature, runtime, adapter, integration);

  // Match Divine's startup order: register the Extensions entry as soon as BC
  // is ready, before the asset/inventory integration performs its slower waits.
  let extensionMenuRegistered = false;
  if (await waitForPreferenceRegistrationApi()) {
    try {
      extensionMenuRegistered = registerSettingsMenu(panel);
      if (extensionMenuRegistered) {
        console.info(`[${APP_NAME}] Registered in Bondage Club Preferences > Extensions.`);
      }
    } catch (error) {
      console.error(`[${APP_NAME}] Bondage Club rejected the Extensions registration.`, error);
    }
  } else {
    console.warn(`[${APP_NAME}] PreferenceRegisterExtensionSetting was not available after ${PREFERENCE_API_WAIT_MS}ms.`);
  }

  try {
    await runtime.startAll();
    console.info(`[${APP_NAME}] ${APP_VERSION} live integration is ready.`);
  } catch (error) {
    console.error(`[${APP_NAME}] Startup finished with one or more failed services.`, error);
  }

  // Keep a small, clickable status badge visible so a successful userscript
  // load is distinguishable from a fully working game integration. The native
  // Extensions entry expands the same panel when the user opens its settings.
  panel.mount(!extensionMenuRegistered);
  if (!extensionMenuRegistered) {
    console.warn(`[${APP_NAME}] Native Extensions registration unavailable; opening the diagnostic panel.`);
  } else {
    console.info(`[${APP_NAME}] Startup indicator mounted; open Preferences > Extensions > Lucy Lock Settings for the full panel.`);
  }

  window.addEventListener("pagehide", () => {
    panel.unmount();
    void runtime.stopAll();
  }, { once: true });
}

if (typeof window !== "undefined" && typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => { void boot(); }, { once: true });
  } else {
    void boot();
  }
}
