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
  assert.equal(reg.get(active.id).pendingHandoff, null);
});

test('managers are not unlockers', () => {
  const reg = registry();
  const draft = reg.createDraft({ wearerMemberNumber: 100, ownerMemberNumber: 300, itemGroup: 'ItemTorso', itemName: 'Harness', appliedBy: 200, soleKeyholder: 200, managers: [400] });
  reg.activate(draft.id, 200);
  assert.throws(() => reg.release(draft.id, 400), /Permission denied/);
});
