import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../src/platform/LockIntegration.ts', import.meta.url), 'utf8');

test('live integration wires the command guard and both official safeword guards', () => {
  const start = source.indexOf('private installHooks(): void');
  assert.notEqual(start, -1, 'installHooks must exist');
  const end = source.indexOf('\n  private installLockHooks(): void', start);
  assert.notEqual(end, -1, 'installHooks boundary must be discoverable');
  const body = source.slice(start, end);
  assert.match(body, /this\.installCommandGuard\(\);/);
  assert.match(body, /this\.installSafewordHooks\(\);/);
  assert.match(source, /\["ChatRoomSafewordRevert", game\.ChatRoomSafewordRevert\]/);
  assert.match(source, /\["ChatRoomSafewordRelease", game\.ChatRoomSafewordRelease\]/);
});

test('safeword API preflight happens before installing the lock system', () => {
  const preflight = source.indexOf('["ChatRoomSafewordRevert", game.ChatRoomSafewordRevert]');
  const installHooks = source.indexOf('this.installHooks();');
  assert.ok(preflight >= 0 && installHooks >= 0 && preflight < installHooks);
});
