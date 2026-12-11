export type DigestProvider = Pick<Crypto, "subtle">;

function canonical(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(canonical).join(",")}]`;
  const entries = Object.entries(value as Record<string, unknown>).sort(([a], [b]) => a.localeCompare(b));
  return `{${entries.map(([key, item]) => `${JSON.stringify(key)}:${canonical(item)}`).join(",")}}`;
}

export function stableStringify(value: unknown): string {
  return canonical(value);
}

export async function sha256Hex(value: string, provider: DigestProvider = globalThis.crypto): Promise<string> {
  if (!provider?.subtle) throw new Error("Web Crypto SHA-256 is unavailable.");
  const bytes = new TextEncoder().encode(value);
  const digest = await provider.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

export interface IntegritySeal {
  revision: number;
  hash: string;
}

export async function sealSnapshot(value: unknown, revision: number): Promise<IntegritySeal> {
  return { revision, hash: await sha256Hex(stableStringify(value)) };
}

export async function verifySnapshot(value: unknown, seal: IntegritySeal): Promise<boolean> {
  if (!seal || !Number.isSafeInteger(seal.revision) || typeof seal.hash !== "string") return false;
  return (await sha256Hex(stableStringify(value))) === seal.hash;
}
