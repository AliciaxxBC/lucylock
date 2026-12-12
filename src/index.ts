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

const GUARD = Symbol.for("lucy-lock.runtime.v0.2.9");
type GuardedWindow = Window & { [key: symbol]: boolean };

type LucyRuntimeStatus = {
  version: string;
  state: "loading" | "ready" | "warning" | "error";
  message: string;
  open?: () => void;
};

function publishStatus(
  state: LucyRuntimeStatus["state"],
  message: string,
  panel?: LucyLockPanel
): void {
  (window as any).LucyLockStatus = {
    version: APP_VERSION,
    state,
    message,
    ...(panel ? { open: () => panel.openFromExtensions() } : {})
  } satisfies LucyRuntimeStatus;

  // Successful startup is silent; only failures and warnings are logged.
  if (state === "error") console.error("[" + APP_NAME + "] " + message);
  else if (state === "warning") console.warn("[" + APP_NAME + "] " + message);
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

/** Wait for BC's preference bootstrap without blocking the lock engine. */
async function waitForPreferenceRegistrationApi(): Promise<void> {
  while (typeof (globalThis as any).PreferenceRegisterExtensionSetting !== "function") {
    await new Promise(resolve => setTimeout(resolve, 100));
  }
}

async function boot(): Promise<void> {
  const guarded = window as unknown as GuardedWindow;
  if (guarded[GUARD]) return;
  guarded[GUARD] = true;
  (window as any).LucyLockStatus = {
    version: APP_VERSION,
    state: "loading",
    message: "Waiting for Bondage Club login."
  } satisfies LucyRuntimeStatus;

  try {
    try {
      // Divine registers with the shared BC Mod SDK before waiting for login.
      registerLucyMod();
    } catch (error) {
      // Integration retries registration after login; keep the reason visible in console.
      console.warn("[" + APP_NAME + "] Early Mod SDK registration failed; will retry after login.", error);
    }

    const adapter = new BondageClubAdapter();
    await waitForLoggedInPlayer(adapter);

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

    // The full-screen UI is mounted only when the user opens Extensions or
    // selects Lucy Lock from Bondage Club's native padlock picker. There is
    // no permanent minimized/floating badge.
    const panel = new LucyLockPanel(feature, runtime, adapter, integration);

    let preferencesRegistered = false;
    let preferenceError: string | null = null;
    const preferenceRegistration = waitForPreferenceRegistrationApi()
      .then(() => {
        if (!registerSettingsMenu(panel)) {
          throw new Error("PreferenceRegisterExtensionSetting was available but Lucy Lock was not registered.");
        }
        preferencesRegistered = true;
        if (integration.isReady()) {
          publishStatus("ready", "Lucy Lock and its native Extensions screen are registered.", panel);
        }
      })
      .catch(error => {
        preferenceError = error instanceof Error ? error.message : String(error);
        publishStatus("warning", "Preferences > Extensions registration failed: " + preferenceError, panel);
      });

    window.addEventListener("pagehide", () => {
      panel.dispose();
      void runtime.stopAll();
    }, { once: true });

    try {
      await runtime.startAll();
      if (integration.isReady() && preferencesRegistered) {
        publishStatus("ready", "Lucy Lock is ready.", panel);
      } else if (integration.isReady()) {
        publishStatus(
          "warning",
          preferenceError
            ? "The lock engine is active, but Extensions registration failed: " + preferenceError
            : "The lock engine is active; Bondage Club's Extensions registration API has not appeared yet.",
          panel
        );
      } else {
        const failed = runtime.status().filter(item => item.status === "failed")
          .map(item => item.name + ": " + (item.error ?? "unknown error")).join("; ");
        publishStatus("error", failed || "Lucy Lock did not finish starting its Bondage Club integration.", panel);
      }
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      const failures = runtime.status().filter(item => item.status === "failed")
        .map(item => item.name + ": " + (item.error ?? "unknown error")).join("; ");
      publishStatus("error", failures || detail, panel);
    }

    // Registration intentionally does not block the rest of startup.
    void preferenceRegistration;
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    publishStatus("error", "Lucy Lock boot failed: " + detail);
  }
}

if (typeof window !== "undefined" && typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => { void boot(); }, { once: true });
  } else {
    void boot();
  }
}
