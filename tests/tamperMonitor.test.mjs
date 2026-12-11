import test from 'node:test';
import assert from 'node:assert/strict';
import { TamperMonitor } from '../.tmp/test-build/runtime/TamperMonitor.js';

test('watchdog attempts a bounded repair after a fingerprint mismatch', async () => {
  let current = 'clean'; let repairs = 0; let events = 0;
  const monitor = new TamperMonitor({
    readFingerprint: () => current,
    repairFromTrustedSnapshot: () => { repairs++; current = 'clean'; return true; },
    onTamper: () => { events++; }, now: () => 10_000
  });
  await monitor.refreshBaseline(); current = 'modified';
  assert.equal(await monitor.check(), 'repaired');
  assert.equal(repairs, 1); assert.equal(events, 1);
  assert.equal(await monitor.check(), 'clean');
});

test('watchdog cools down if repair fails', async () => {
  let current = 'clean';
  const monitor = new TamperMonitor({ readFingerprint: () => current, repairFromTrustedSnapshot: () => false, onTamper: () => undefined, now: () => 50_000 });
  await monitor.refreshBaseline(); current = 'modified';
  assert.equal(await monitor.check(), 'cooldown');
  assert.equal(await monitor.check(), 'cooldown');
});
