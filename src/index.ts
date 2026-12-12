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
import { showStartupNotice } from "./ui/startupNotice.js";

const GUARD = Symbol.for("lucy-lock.runtime.v0.2.8");
type GuardedWindow = Window & { [key: symbol]: boolean };

type LucyRuntimeStatus = {
  version: string;
  state: "loading" | "starting" | "working" | "warning" | "error";
  message: string;
  open?: () => void;
};

function publishStatus(
  state: LucyRuntimeStatus["state"],
  message: string,
  panel?: LucyLockPanel
): void {
  const status: LucyRuntimeStatus = {
    version: APP_VERSION,
    state,
    message,
    ...(panel ? { open: () => panel.mount(true) } : {})
  };
  (window as any).LucyLockStatus = status;
  showStartupNotice(state, message, panel ? () => panel.mount(true) : undefined);

  if (state === "error") console.error("[" + APP_NAME + "] " + message);
  else if (state === "warning") console.warn("[" + APP_NAME + "] " + message);
  else console.info("[" + APP_NAME + "] " + message);
}

/** Follow Divine's login sequence: wait for BC's login promise, then player settings. */
async function waitForLoggedInPlayer(adapter: BondageClubAdapter): Promise<void> {
  const waitForLogin = (globalThis as any).ServerIsLoggedInAsync;
  if (typeof waitForLogin === "function") {
    try {
      await waitForLogin.call(globalThis);
    } catch {
      // Older or unusual hosts may not expose a working login promise.
      // The player/settings poll below remains the fallback.
    }
  }
  await adapter.waitForPlayer();
}

/** Wait for BC's preference bootstrap without blocking the lock engine or its status UI. */
async function waitForPreferenceRegistrationApi(): Promise<void> {
  while (typeof (globalThis as any).PreferenceRegisterExtensionSetting !== "function") {
    await new Promise(resolve => setTimeout(resolve, 100));
  }
}

async function boot(): Promise<void> {
  const guarded = window as unknown as GuardedWindow;
  if (guarded[GUARD]) return;
  guarded[GUARD] = true;

  // This confirms that the runtime file executed; it does not claim the engine is ready yet.
  publishStatus("loading", "The Lucy Lock runtime loaded. Waiting for Bondage Club player data and login.");

  try {
    try {
      // Divine registers with the shared BC Mod SDK before waiting for login.
      registerLucyMod();
      console.info("[" + APP_NAME + "] Registered with the Bondage Club Mod SDK.");
    } catch (error) {
      // Do not hide startup. The integration retries registration after login
      // and the final notice exposes the actual failure if it persists.
      console.error("[" + APP_NAME + "] Early Mod SDK registration failed; will retry after login.", error);
    }

    const adapter = new BondageClubAdapter();
    await waitForLoggedInPlayer(adapter);
    publishStatus("starting", "Bondage Club player data is ready. Initialising Lucy Lock's native padlock and game hooks.");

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
        console.warn("[" + APP_NAME + "] Persistent-state mismatch detected.", {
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
    panel.mount(false);

    let preferencesRegistered = false;
    let preferenceError: string | null = null;
    const preferenceRegistration = waitForPreferenceRegistrationApi()
      .then(() => {
        if (!registerSettingsMenu(panel)) {
          throw new Error("PreferenceRegisterExtensionSetting was available but Lucy Lock was not registered.");
        }
        preferencesRegistered = true;
        console.info("[" + APP_NAME + "] Registered in Bondage Club Preferences > Extensions.");
        if (integration.isReady()) {
          publishStatus(
            "working",
            "Version " + APP_VERSION + " is active. The native padlock and Preferences > Extensions entry are registered.",
            panel
          );
        }
      })
      .catch(error => {
        preferenceError = error instanceof Error ? error.message : String(error);
        console.error("[" + APP_NAME + "] Could not register the Preferences > Extensions entry.", error);
        if (integration.isReady()) {
          publishStatus("warning", "The lock engine is active, but Preferences > Extensions registration failed: " + preferenceError, panel);
        }
      });

    window.addEventListener("pagehide", () => {
      panel.unmount();
      void runtime.stopAll();
    }, { once: true });

    try {
      await runtime.startAll();
      if (integration.isReady() && preferencesRegistered) {
        publishStatus(
          "working",
          "Version " + APP_VERSION + " is active. The native padlock and Preferences > Extensions entry are registered.",
          panel
        );
      } else if (integration.isReady()) {
        publishStatus(
          "warning",
          preferenceError
            ? "The lock engine is active, but Preferences > Extensions registration failed: " + preferenceError
            : "The lock engine is active, but Bondage Club's Preferences > Extensions registration API has not appeared yet.",
          panel
        );
      } else {
        const failed = runtime.status().filter(item => item.status === "failed")
          .map(item => item.name + ": " + (item.error ?? "unknown error")).join("; ");
        publishStatus("error", failed || "Lucy Lock did not finish starting its Bondage Club integration.", panel);
      }
      console.info("[" + APP_NAME + "] " + APP_VERSION + " startup services finished.");
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      const failures = runtime.status().filter(item => item.status === "failed")
        .map(item => item.name + ": " + (item.error ?? "unknown error")).join("; ");
      publishStatus("error", failures || detail, panel);
      console.error("[" + APP_NAME + "] Startup finished with one or more failed services.", error);
    }

    // Preference registration intentionally does not block the rest of startup.
    void preferenceRegistration;
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    publishStatus("error", "Lucy Lock boot failed: " + detail);
    console.error("[" + APP_NAME + "] Boot failed.", error);
  }
}

if (typeof window !== "undefined" && typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => { void boot(); }, { once: true });
  } else {
    void boot();
  }
}
