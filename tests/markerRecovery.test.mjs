import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../src/platform/LockIntegration.ts', import.meta.url), 'utf8');

test('startup reconstructs missing Lucy registry entries from BC-synchronised item markers', () => {
  const startup = source.indexOf('await this.recoverOrphanedLucyLocks();');
  const drafts = source.indexOf('await this.recoverInterruptedDrafts();');
  assert.ok(startup >= 0 && drafts > startup, 'orphan-marker recovery must run before draft reconciliation');
  assert.match(source, /item\.Property\?\.LucyLock !== true/);
  assert.match(source, /item\.Property\?\.LockedBy !== BC_BASE_LOCK/);
  assert.match(source, /snapshotLockedItem\(slot\.group\)/);
  assert.match(source, /this\.feature\.createDraft\(/);
});

test('enforcement hooks still recognise marked locks after the registry entry is missing', () => {
  assert.match(source, /private markerRecord\(/);
  assert.match(source, /private markerRecordsForCharacter\(/);
  assert.match(source, /return this\.markerRecord\(target, group, item\);/);
  assert.match(source, /\.\.\.this\.markerRecordsForCharacter\(target\)/);
  assert.match(source, /const currentOwner = target\?\.IsPlayer\?\.\(\)/);
});

test('marker recovery runs again after Bondage Club room synchronisation', () => {
  const syncStart = source.indexOf('hookGameFunction("ChatRoomSync"');
  assert.notEqual(syncStart, -1, 'ChatRoomSync observer must be installed');
  const syncEnd = source.indexOf('this.setStatus("Bondage Club integration is active.', syncStart);
  const syncHook = source.slice(syncStart, syncEnd === -1 ? undefined : syncEnd);
  assert.match(syncHook, /await this\.recoverOrphanedLucyLocks\(\)/);
  assert.match(syncHook, /await this\.reconcileLocal\(null, true\)/);
});
