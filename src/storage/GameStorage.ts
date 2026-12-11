import type { KeyValueStorage } from "./StorageManager.js";

interface StorageGameGlobals {
  Player?: { ExtensionSettings?: Record<string, unknown> };
  LZString?: {
    compressToBase64?: (value: string) => string;
    decompressFromBase64?: (value: string) => string | null;
  };
  ServerPlayerExtensionSettingsSync?: (key: string) => void;
}

export class BondageClubExtensionSettingsStorage implements KeyValueStorage {
  constructor(private readonly game: StorageGameGlobals = globalThis as unknown as StorageGameGlobals) {
    if (!this.isAvailable()) throw new Error("Bondage Club extension settings are unavailable.");
  }

  isAvailable(): boolean {
    return !!this.game.Player?.ExtensionSettings
      && typeof this.game.LZString?.compressToBase64 === "function"
      && typeof this.game.LZString?.decompressFromBase64 === "function"
      && typeof this.game.ServerPlayerExtensionSettingsSync === "function";
  }

  getItem(key: string): string | null {
    const raw = this.game.Player?.ExtensionSettings?.[key];
    if (typeof raw !== "string") return null;
    try { return this.game.LZString!.decompressFromBase64!(raw); }
    catch { return null; }
  }

  setItem(key: string, value: string): void {
    const compressed = this.game.LZString!.compressToBase64!(value);
    if (typeof compressed !== "string" || !compressed) throw new Error("Bondage Club storage compression failed.");
    this.game.Player!.ExtensionSettings![key] = compressed;
    this.game.ServerPlayerExtensionSettingsSync!(key);
  }

  removeItem(key: string): void {
    delete this.game.Player!.ExtensionSettings![key];
    this.game.ServerPlayerExtensionSettingsSync!(key);
  }
}

/** Mirrors local JSON to BC extension settings and browser storage where available. */
export class MirroredStorage implements KeyValueStorage {
  constructor(private readonly backends: readonly KeyValueStorage[]) {
    if (backends.length === 0) throw new Error("At least one storage backend is required.");
  }

  getItem(key: string): string | null {
    const values = this.backends.map((backend) => {
      try { return backend.getItem(key); } catch { return null; }
    }).filter((value): value is string => value !== null);
    if (values.length < 2) return values[0] ?? null;
    // Prefer the valid highest-revision Lucy JSON record; preserve opaque values as fallback.
    const parsed = values.map((value) => {
      try {
        const data = JSON.parse(value) as { revision?: unknown; schemaVersion?: unknown };
        return { value, revision: Number.isSafeInteger(data.revision) ? Number(data.revision) : -1, valid: data.schemaVersion === 1 };
      } catch { return { value, revision: -1, valid: false }; }
    }).filter((item) => item.valid).sort((a, b) => b.revision - a.revision);
    return parsed[0]?.value ?? values[0] ?? null;
  }

  setItem(key: string, value: string): void {
    let successes = 0;
    let lastError: unknown;
    for (const backend of this.backends) {
      try { backend.setItem(key, value); successes++; }
      catch (error) { lastError = error; }
    }
    if (successes === 0) throw lastError instanceof Error ? lastError : new Error("All Lucy Lock storage backends failed.");
  }

  removeItem(key: string): void {
    for (const backend of this.backends) {
      try { backend.removeItem(key); } catch { /* Continue removing from other replicas. */ }
    }
  }
}
