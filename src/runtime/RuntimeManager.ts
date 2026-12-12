export type StopFunction = () => void | Promise<void>;
export type ServiceStart = () => StopFunction | void | Promise<StopFunction | void>;
export type ServiceStatus = "registered" | "starting" | "running" | "stopped" | "failed";

interface ServiceRecord {
  name: string;
  start: ServiceStart;
  stop: StopFunction | null;
  status: ServiceStatus;
  error: string | null;
}

export class RuntimeManager {
  private readonly services = new Map<string, ServiceRecord>();

  register(name: string, start: ServiceStart): void {
    if (!name.trim()) throw new Error("Runtime service needs a name.");
    if (this.services.has(name)) throw new Error(`Runtime service already registered: ${name}`);
    this.services.set(name, { name, start, stop: null, status: "registered", error: null });
  }

  async start(name: string): Promise<void> {
    const service = this.require(name);
    if (service.status === "running" || service.status === "starting") return;
    service.status = "starting";
    service.error = null;
    try {
      service.stop = (await service.start()) ?? null;
      service.status = "running";
    } catch (error) {
      service.status = "failed";
      service.error = error instanceof Error ? error.message : String(error);
      throw error;
    }
  }

  async startAll(): Promise<void> {
    const failures: string[] = [];
    for (const name of this.services.keys()) {
      try { await this.start(name); }
      catch (error) {
        const detail = error instanceof Error ? error.message : String(error);
        failures.push(`${name}: ${detail}`);
      }
    }
    if (failures.length) throw new Error(`Runtime services failed to start: ${failures.join("; ")}`);
  }

  async stop(name: string): Promise<void> {
    const service = this.require(name);
    if (service.stop) await service.stop();
    service.stop = null;
    service.status = "stopped";
  }

  async stopAll(): Promise<void> {
    for (const name of [...this.services.keys()].reverse()) await this.stop(name);
  }

  status(): Array<{ name: string; status: ServiceStatus; error: string | null }> {
    return [...this.services.values()].map(({ name, status, error }) => ({ name, status, error }));
  }

  private require(name: string): ServiceRecord {
    const service = this.services.get(name);
    if (!service) throw new Error(`Unknown runtime service: ${name}`);
    return service;
  }
}
