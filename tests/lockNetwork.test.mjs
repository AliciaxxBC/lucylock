import test from 'node:test';
import assert from 'node:assert/strict';
import { LockNetwork } from '../.tmp/test-build/platform/LockNetwork.js';

class FakeMessaging {
  handlers = new Map();
  sent = [];
  start() {}
  stop() { this.handlers.clear(); }
  on(name, handler) {
    const list = this.handlers.get(name) ?? new Set(); list.add(handler); this.handlers.set(name, list);
    return () => list.delete(handler);
  }
  send(name, data, target) { this.sent.push({ name, data, target }); return true; }
  receive(name, data, sender) { for (const handler of this.handlers.get(name) ?? []) handler(data, sender); }
}

const wearer = { MemberNumber: 100, IsPlayer: () => false };
const record = (id = 'lock-a', revision = 2) => ({
  id, wearerMemberNumber: 100, ownerMemberNumber: 300, itemGroup: 'ItemTorso', itemName: 'Harness',
  soleKeyholder: 200, managers: [100, 300, 400], status: 'active', revision, pendingHandoff: null
});

test('remote snapshots are sanitised and owner/wearer are removed from managers', () => {
  const messaging = new FakeMessaging();
  const network = new LockNetwork(messaging, () => [], () => 200);
  network.start();
  messaging.receive('locks:sync', { wearerMemberNumber: 100, locks: [record()] }, wearer);
  const remote = network.getRemoteLock(100, 'ItemTorso');
  assert.deepEqual(remote.managers, [400]);
  network.stop();
});

test('withdrawn lock snapshots cannot be replayed to resurrect a lock', () => {
  const messaging = new FakeMessaging();
  const network = new LockNetwork(messaging, () => [], () => 200);
  network.start();
  messaging.receive('locks:sync', { wearerMemberNumber: 100, locks: [record()] }, wearer);
  assert.ok(network.getRemoteLock(100, 'ItemTorso'));
  messaging.receive('locks:sync', { wearerMemberNumber: 100, locks: [] }, wearer);
  assert.equal(network.getRemoteLock(100, 'ItemTorso'), null);
  messaging.receive('locks:sync', { wearerMemberNumber: 100, locks: [record()] }, wearer);
  assert.equal(network.getRemoteLock(100, 'ItemTorso'), null);
  messaging.receive('locks:sync', { wearerMemberNumber: 100, locks: [record('lock-b', 1)] }, wearer);
  assert.equal(network.getRemoteLock(100, 'ItemTorso').id, 'lock-b');
  network.stop();
});

test('malformed snapshots do not erase a previously accepted snapshot', () => {
  const messaging = new FakeMessaging();
  const network = new LockNetwork(messaging, () => [], () => 200);
  network.start();
  messaging.receive('locks:sync', { wearerMemberNumber: 100, locks: [record()] }, wearer);
  messaging.receive('locks:sync', { wearerMemberNumber: 100, locks: [{ ...record(), soleKeyholder: 100 }] }, wearer);
  assert.equal(network.getRemoteLock(100, 'ItemTorso').id, 'lock-a');
  network.stop();
});
