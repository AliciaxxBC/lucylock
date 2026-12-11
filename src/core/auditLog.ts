import { AUDIT_MAX_EVENTS } from "../config.js";
import { sha256Hex, stableStringify } from "./integrity.js";
import type { AuditEvent, AuditKind, LucyState, MemberNumber } from "./types.js";

export interface AuditInput {
  kind: AuditKind;
  actor?: MemberNumber | null;
  target?: MemberNumber | null;
  lockId?: string | null;
  detail?: string;
  at?: number;
}

export async function appendAudit(state: LucyState, input: AuditInput): Promise<LucyState> {
  const previousHash = state.audit.at(-1)?.hash ?? state.auditAnchor;
  const core = {
    id: globalThis.crypto.randomUUID(),
    at: input.at ?? Date.now(),
    kind: input.kind,
    actor: input.actor ?? null,
    target: input.target ?? null,
    lockId: input.lockId ?? null,
    detail: (input.detail ?? "").slice(0, 240),
    previousHash
  };
  const event: AuditEvent = { ...core, hash: await sha256Hex(stableStringify(core)) };
  const audit = [...state.audit, event];
  let auditAnchor = state.auditAnchor;
  if (audit.length > AUDIT_MAX_EVENTS) {
    const removed = audit.splice(0, audit.length - AUDIT_MAX_EVENTS);
    auditAnchor = removed.at(-1)?.hash ?? auditAnchor;
  }
  return { ...state, revision: state.revision + 1, audit, auditAnchor };
}

export async function verifyAuditChain(state: Pick<LucyState, "audit" | "auditAnchor">): Promise<boolean> {
  let previousHash = state.auditAnchor;
  for (const event of state.audit) {
    if (event.previousHash !== previousHash) return false;
    const { hash, ...core } = event;
    const expected = await sha256Hex(stableStringify(core));
    if (hash !== expected) return false;
    previousHash = hash;
  }
  return true;
}
