import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const integration = await readFile(new URL('../src/platform/LockIntegration.ts', import.meta.url), 'utf8');
const panel = await readFile(new URL('../src/ui/panel.ts', import.meta.url), 'utf8');

test('remote Lucy Lock selection requests wearer approval instead of editing remote appearance', () => {
  assert.match(integration, /if \(!target\?\.IsPlayer\?\.\(\)\)\s*\{[\s\S]*?this\.sendRemoteLockRequest\(target, itemOrGroup\);[\s\S]*?return undefined;/);
  assert.match(integration, /this\.messaging\.send\("lock:request"/);
  assert.match(integration, /return !this\.canRequestRemoteLock\(target\);/);
});

test('wearer approval creates the lock on the wearer client and assigns the requester the sole key', () => {
  assert.match(integration, /async acceptLockRequest\(requestId: string\)/);
  assert.match(integration, /this\.createLock\(request\.itemGroup, request\.requesterMemberNumber, request\.requesterMemberNumber\)/);
  assert.match(integration, /expiresAt: receivedAt \+ LOCK_REQUEST_TTL_MS/);
  assert.match(integration, /sender\?\.CanInteract\?\.\(\) !== true/);
  assert.match(panel, /Approve & give key/);
  assert.match(panel, /Decline/);
});

test('the applier identity survives Bondage Club appearance compression', () => {
  assert.match(integration, /result\.LucyAppliedBy = appliedBy/);
  assert.match(integration, /properties\.LucyAppliedBy/);
});
