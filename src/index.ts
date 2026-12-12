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

const GUARD = Symbol.for("lucy-lock.runtime.v0.2.7");
type GuardedWindow = Window & { [key: symbol]: boolean };

/** Wait for BC's preference bootstrap without blocking the lock engine or its status badge. */
async function waitForPreferenceRegistrationApi(): Promise<void> {
  while (typeof (globalThis as any).PreferenceRegisterExtensionSetting !== "function") {
    await new Promise(resolve => setTimeout(resolve, 100));
  }
}

async function boot(): Promise<void> {
  const guarded = window as unknown as GuardedWindow;
  if (guarded[GUARD]) return;
  guarded[GUARD] = true;

  // Divine registers with the shared BC Mod SDK before waiting for login.
  // The shared metadata record is available through the SDK; this package does not create its own UI.
  try {
    registerLucyMod();
    console.info(`[${APP_NAME}] Registered in the shared Mod SDK metadata registry (window.bcModSdk.getModsInfo()).`);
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

  // Show proof of execution as soon as player data is ready; this does not wait
  // for asset downloads, optional APIs, or the Preferences menu lifecycle.
  panel.mount(false);

  // Divine registers this once the player is logged in. Keep waiting if BC's
  // Preferences bootstrap is later than Player.ExtensionSettings; do not give
  // up after a fixed timeout and silently leave the entry permanently absent.
  void waitForPreferenceRegistrationApi().then(() => {
    if (!registerSettingsMenu(panel)) {
      throw new Error("PreferenceRegisterExtensionSetting was present but Lucy Lock was not registered.");
    }
    console.info(`[${APP_NAME}] Registered in Bondage Club Preferences > Extensions.`);
  }).catch(error => {
    console.error(`[${APP_NAME}] Could not register the Preferences > Extensions entry.`, error);
  });

  window.addEventListener("pagehide", () => {
    panel.unmount();
    void runtime.stopAll();
  }, { once: true });

  try {
    await runtime.startAll();
    console.info(`[${APP_NAME}] ${APP_VERSION} live integration is ready.`);
  } catch (error) {
    console.error(`[${APP_NAME}] Startup finished with one or more failed services.`, error);
  }
}

if (typeof window !== "undefined" && typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => { void boot(); }, { once: true });
  } else {
    void boot();
  }
}
