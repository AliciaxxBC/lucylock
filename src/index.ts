import { APP_NAME, APP_VERSION } from "./config.js";
import { sha256Hex } from "./core/integrity.js";
import { FeatureRegistry } from "./features/FeatureRegistry.js";
import { PadlockFeature } from "./features/padlock/index.js";
import { BondageClubAdapter } from "./platform/BondageClubAdapter.js";
import { RuntimeManager } from "./runtime/RuntimeManager.js";
import { TamperMonitor } from "./runtime/TamperMonitor.js";
import { preferredStorage, StorageManager } from "./storage/StorageManager.js";
import { LucyLockPanel } from "./ui/panel.js";

const GUARD = Symbol.for("lucy-lock.runtime.v1");
type GuardedWindow = Window & { [key: symbol]: boolean };

async function boot(): Promise<void> {
  const guarded = window as unknown as GuardedWindow;
  if (guarded[GUARD]) return;
  guarded[GUARD] = true;
  const storage = new StorageManager(preferredStorage());
  const initial = storage.load();
  storage.save(initial);
  const runtime = new RuntimeManager();
  const adapter = new BondageClubAdapter();
  let monitor: TamperMonitor | null = null;
  let lastTamperDetail = "Persistent state mismatch.";
  const feature = new PadlockFeature(initial, (state) => storage.save(state), async () => { await monitor?.refreshBaseline(); });
  const features = new FeatureRegistry();
  features.register({ id: "padlock-core", name: "Padlock Engine", description: "Lock registry, explicit permissions, single-key handoffs and audit history.", start: () => () => undefined });
  monitor = new TamperMonitor({
    readFingerprint: async () => sha256Hex(storage.readRaw() ?? "<empty-storage>"),
    repairFromTrustedSnapshot: () => feature.restoreLastKnownGood(Date.now(), lastTamperDetail),
    onTamper: (event) => { lastTamperDetail = `Expected ${event.expected.slice(0, 48)}; observed ${event.observed.slice(0, 48)}.`; console.warn(`[${APP_NAME}] Persistent-state mismatch detected.`, event); },
    intervalMs: initial.settings.watchdogIntervalMs, maxRepairsPerWindow: initial.settings.maxRepairsPerWindow,
    repairWindowMs: initial.settings.repairWindowMs, cooldownMs: initial.settings.cooldownMs
  });
  for (const item of features.list()) runtime.register(item.id, item.start);
  runtime.register("tamper-watchdog", () => monitor!.start());
  new LucyLockPanel(feature, runtime, adapter).mount();
  try { await runtime.startAll(); console.info(`[${APP_NAME}] ${APP_VERSION} foundation ready. Game lock hooks are not installed yet.`); }
  catch (error) { console.error(`[${APP_NAME}] One or more runtime services failed to start.`, error); }
  window.addEventListener("pagehide", () => { void runtime.stopAll(); }, { once: true });
}

if (typeof window !== "undefined" && typeof document !== "undefined") {
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => { void boot(); }, { once: true });
  else void boot();
}
