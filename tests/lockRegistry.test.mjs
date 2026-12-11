import test from 'node:test';
import assert from 'node:assert/strict';
import { LockRegistry } from '../.tmp/test-build/core/lockRegistry.js';

function registry() { let id = 0; return new LockRegistry([], () => `id-${++id}`); }
function createActiveLock(reg = registry()) {
  const draft = reg.createDraft({ wearerMemberNumber: 100, ownerMemberNumber: 300, itemGroup: 'ItemTorso', itemName: 'TestHarness', appliedBy: 200, soleKeyholder: 200 }, 1000);
  return reg.activate(draft.id, 200, 1001);
}

test('draft activation is permission-gated', () => {
  const reg = registry();
  const draft = reg.createDraft({ wearerMemberNumber: 100, ownerMemberNumber: 300, itemGroup: 'ItemTorso', itemName: 'Harness', appliedBy: 200, soleKeyholder: 200 }, 10);
  assert.equal(draft.status, 'draft');
  assert.throws(() => reg.activate(draft.id, 300, 11), /Permission denied/);
  assert.equal(reg.activate(draft.id, 200, 12).status, 'active');
});

test('owner cannot be assigned as the sole keyholder', () => {
  assert.throws(() => registry().createDraft({ wearerMemberNumber: 100, ownerMemberNumber: 300, itemGroup: 'ItemTorso', itemName: 'Harness', appliedBy: 200, soleKeyholder: 300 }), /cannot be assigned/);
});

test('the sole key transfers only after the invitee accepts', () => {
  const reg = registry(); const active = createActiveLock(reg);
  const pending = reg.proposeHandoff(active.id, 200, 250, 2000, 30000);
  assert.equal(reg.get(active.id).soleKeyholder, 200);
  assert.throws(() => reg.acceptHandoff(active.id, 251, pending.id, 2100), /Only the invited/);
  const transferred = reg.acceptHandoff(active.id, 250, pending.id, 2101);
  assert.equal(transferred.soleKeyholder, 250);
  assert.equal(transferred.pendingHandoff, null);
  assert.throws(() => reg.release(active.id, 200, 2102), /Permission denied/);
  assert.throws(() => reg.release(active.id, 300, 2102), /Permission denied/);
  assert.equal(reg.release(active.id, 250, 2103).status, 'released');
});

test('handoffs expire and only their sender can cancel them', () => {
  const reg = registry(); const active = createActiveLock(reg);
  const pending = reg.proposeHandoff(active.id, 200, 250, 5000, 10000);
  assert.throws(() => reg.cancelHandoff(active.id, 300, 5100), /Only the current keyholder/);
  assert.throws(() => reg.acceptHandoff(active.id, 250, pending.id, 20001), /expired/);
  // Expiry is enforced without silently mutating the persisted record. A new
  // invitation can replace the expired one after a successful saved change.
  assert.equal(reg.get(active.id).pendingHandoff.id, pending.id);
  const replacement = reg.proposeHandoff(active.id, 200, 260, 20002, 10000);
  assert.notEqual(replacement.id, pending.id);
});

test('owner cannot be added as a manager', () => {
  const reg = registry(); const draft = reg.createDraft({ wearerMemberNumber: 100, ownerMemberNumber: 300, itemGroup: 'ItemTorso', itemName: 'Harness', appliedBy: 200, soleKeyholder: 200 });
  assert.throws(() => reg.setManager(draft.id, 100, 300, true), /cannot be assigned manager/);
});

test('draft snapshot can only be updated by its wearer and must match its slot', () => {
  const reg = registry(); const draft = reg.createDraft({ wearerMemberNumber: 100, ownerMemberNumber: 300, itemGroup: 'ItemTorso', itemName: 'Harness', appliedBy: 100, soleKeyholder: 200 });
  const snapshot = { name: 'Harness', group: 'ItemTorso', color: null, craft: null, property: { TypeRecord: 'test' } };
  assert.throws(() => reg.updateDraftSnapshot(draft.id, 200, snapshot), /Only the wearer/);
  assert.throws(() => reg.updateDraftSnapshot(draft.id, 100, { ...snapshot, group: 'ItemLegs' }), /does not match/);
  assert.deepEqual(reg.updateDraftSnapshot(draft.id, 100, snapshot).itemSnapshot, snapshot);
});

test('managers are not unlockers', () => {
  const reg = registry();
  const draft = reg.createDraft({ wearerMemberNumber: 100, ownerMemberNumber: 300, itemGroup: 'ItemTorso', itemName: 'Harness', appliedBy: 200, soleKeyholder: 200, managers: [400] });
  reg.activate(draft.id, 200);
  assert.throws(() => reg.release(draft.id, 400), /Permission denied/);
});
