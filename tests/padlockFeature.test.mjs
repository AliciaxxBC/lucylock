import test from 'node:test';
import assert from 'node:assert/strict';
import { PadlockFeature } from '../.tmp/test-build/features/padlock/index.js';
import { createDefaultState } from '../.tmp/test-build/storage/StorageManager.js';

const input = {
  wearerMemberNumber: 100,
  ownerMemberNumber: 300,
  itemGroup: 'ItemTorso',
  itemName: 'Harness',
  appliedBy: 100,
  soleKeyholder: 200,
  itemSnapshot: { name: 'Harness', group: 'ItemTorso', color: null, craft: null, property: {} }
};

test('failed persistence rolls back the registry mutation', async () => {
  const feature = new PadlockFeature(createDefaultState(), () => { throw new Error('disk write failed'); });
  await assert.rejects(feature.createDraft(input, 1000), /disk write failed/);
  assert.equal(feature.listLocks().length, 0);
  assert.equal(feature.getState().audit.length, 0);
});

test('draft snapshot and activation are persisted in sequence', async () => {
  const writes = [];
  const feature = new PadlockFeature(createDefaultState(), state => { writes.push(structuredClone(state)); });
  const draft = await feature.createDraft(input, 1000);
  const revisedSnapshot = { ...input.itemSnapshot, property: { TypeRecord: 'validated-by-BC' } };
  await feature.updateDraftSnapshot(draft.id, 100, revisedSnapshot, 1001);
  const active = await feature.activate(draft.id, 100, 1002);
  assert.equal(active.status, 'active');
  assert.deepEqual(active.itemSnapshot, revisedSnapshot);
  assert.equal(writes.length, 3);
  assert.equal(writes.at(-1).locks[0].status, 'active');
});


test('official Bondage Club safeword can release a lock without the keyholder', async () => {
  const writes = [];
  const feature = new PadlockFeature(createDefaultState(), state => { writes.push(structuredClone(state)); });
  const draft = await feature.createDraft(input, 1000);
  await feature.updateDraftSnapshot(draft.id, 100, input.itemSnapshot, 1001);
  await feature.activate(draft.id, 100, 1002);
  // The wearer (100) is deliberately not the keyholder (200).
  const result = await feature.releaseForSafeword(draft.id, 1003);
  assert.equal(result.persisted, true);
  assert.equal(feature.getLock(draft.id).status, 'released');
  assert.equal(feature.getState().audit.at(-1).kind, 'safeword_release');
  assert.match(feature.getState().audit.at(-1).detail, /official Bondage Club safeword/);
});


test('official safeword release stays released in memory when persistence fails', async () => {
  let fail = false;
  const feature = new PadlockFeature(createDefaultState(), () => { if (fail) throw new Error('storage offline'); });
  const draft = await feature.createDraft(input, 2000);
  await feature.updateDraftSnapshot(draft.id, 100, input.itemSnapshot, 2001);
  await feature.activate(draft.id, 100, 2002);
  fail = true;
  const originalError = console.error;
  console.error = () => undefined;
  let result;
  try { result = await feature.releaseForSafeword(draft.id, 2003); }
  finally { console.error = originalError; }
  assert.equal(result.persisted, false);
  assert.equal(feature.getLock(draft.id).status, 'released');
  assert.equal(feature.listLocks().filter(record => record.status === 'active').length, 0);
});
