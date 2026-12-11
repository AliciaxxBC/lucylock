import test from 'node:test';
import assert from 'node:assert/strict';
import { appendAudit, verifyAuditChain } from '../.tmp/test-build/core/auditLog.js';
import { sealSnapshot, stableStringify, verifySnapshot } from '../.tmp/test-build/core/integrity.js';
import { createDefaultState } from '../.tmp/test-build/storage/StorageManager.js';

test('stable serialization ignores object insertion order', () => {
  assert.equal(stableStringify({ b: 2, a: 1 }), stableStringify({ a: 1, b: 2 }));
});

test('snapshot seal detects changed content', async () => {
  const value = { lock: 'abc', revision: 3 };
  const seal = await sealSnapshot(value, 3);
  assert.equal(await verifySnapshot(value, seal), true);
  assert.equal(await verifySnapshot({ ...value, lock: 'changed' }, seal), false);
});

test('audit history is hash chained and edits are detectable', async () => {
  let state = createDefaultState();
  state = await appendAudit(state, { kind: 'lock_drafted', actor: 200, target: 100, lockId: 'l1', at: 1 });
  state = await appendAudit(state, { kind: 'handoff_proposed', actor: 200, target: 250, lockId: 'l1', at: 2 });
  assert.equal(await verifyAuditChain(state), true);
  state.audit[0].detail = 'edited';
  assert.equal(await verifyAuditChain(state), false);
});
