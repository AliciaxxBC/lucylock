import { WATCHDOG_COOLDOWN_MS, WATCHDOG_INTERVAL_MS, WATCHDOG_MAX_REPAIRS, WATCHDOG_WINDOW_MS } from "../config.js";

export interface TamperEvent {
  detectedAt: number;
  expected: string;
  observed: string;
  repairAttempt: number;
}

export interface TamperMonitorOptions {
  readFingerprint: () => Promise<string> | string;
  repairFromTrustedSnapshot: () => Promise<boolean> | boolean;
  onTamper: (event: TamperEvent) => void | Promise<void>;
  intervalMs?: number;
  maxRepairsPerWindow?: number;
  repairWindowMs?: number;
  cooldownMs?: number;
  now?: () => number;
}

/** A bounded watchdog: it reports mismatches, attempts limited repair, then cools down. */
export class TamperMonitor {
  private timer: ReturnType<typeof setInterval> | null = null;
  private expected: string | null = null;
  private repairs: number[] = [];
  private cooldownUntil = 0;
  private checking = false;
  private readonly now: () => number;

  constructor(private readonly options: TamperMonitorOptions) {
    this.now = options.now ?? Date.now;
  }

  async start(): Promise<() => void> {
    if (this.timer) return () => this.stop();
    this.expected = await this.options.readFingerprint();
    this.timer = setInterval(() => { void this.check(); }, this.options.intervalMs ?? WATCHDOG_INTERVAL_MS);
    return () => this.stop();
  }

  stop(): void {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
  }

  /** Call after a validated, authorised state change to accept its new fingerprint. */
  async refreshBaseline(): Promise<void> {
    this.expected = await this.options.readFingerprint();
  }

  async check(): Promise<"clean" | "repaired" | "cooldown" | "busy"> {
    if (this.checking) return "busy";
    const now = this.now();
    if (now < this.cooldownUntil) return "cooldown";
    this.checking = true;
    try {
      const observed = await this.options.readFingerprint();
      if (this.expected === null) this.expected = observed;
      if (observed === this.expected) return "clean";

      const windowMs = this.options.repairWindowMs ?? WATCHDOG_WINDOW_MS;
      this.repairs = this.repairs.filter((time) => now - time <= windowMs);
      const limit = this.options.maxRepairsPerWindow ?? WATCHDOG_MAX_REPAIRS;
      const repairAttempt = this.repairs.length + 1;
      await this.options.onTamper({ detectedAt: now, expected: this.expected, observed, repairAttempt });
      if (this.repairs.length >= limit) {
        this.cooldownUntil = now + (this.options.cooldownMs ?? WATCHDOG_COOLDOWN_MS);
        return "cooldown";
      }

      this.repairs.push(now);
      const repaired = await this.options.repairFromTrustedSnapshot();
      if (!repaired) {
        this.cooldownUntil = now + (this.options.cooldownMs ?? WATCHDOG_COOLDOWN_MS);
        return "cooldown";
      }
      return "repaired";
    } finally {
      this.checking = false;
    }
  }
}
