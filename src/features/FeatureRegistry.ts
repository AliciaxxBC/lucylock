import type { ServiceStart } from "../runtime/RuntimeManager.js";

export interface LucyFeature {
  id: string;
  name: string;
  description: string;
  start: ServiceStart;
}

export class FeatureRegistry {
  private readonly features = new Map<string, LucyFeature>();

  register(feature: LucyFeature): void {
    if (!feature.id.trim() || this.features.has(feature.id)) throw new Error(`Invalid or duplicate feature id: ${feature.id}`);
    this.features.set(feature.id, feature);
  }

  list(): LucyFeature[] {
    return [...this.features.values()];
  }

  get(id: string): LucyFeature | null {
    return this.features.get(id) ?? null;
  }
}
