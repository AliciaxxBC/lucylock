import test from 'node:test';
import assert from 'node:assert/strict';
import { StorageManager, createDefaultState } from '../.tmp/test-build/storage/StorageManager.js';

class FakeStorage {
  values = new Map();
  getItem(key) { return this.values.get(key) ?? null; }
  setItem(key, value) { this.values.set(key, value); }
  removeItem(key) { this.values.delete(key); }
}

test('storage round-trips and keeps the previous primary as backup', () => {
  const backend = new FakeStorage(); const storage = new StorageManager(backend, 'main', 'backup');
  const first = createDefaultState(); storage.save(first);
  const second = { ...first, revision: 2 }; storage.save(second);
  assert.equal(JSON.parse(backend.getItem('backup')).revision, 0);
  assert.equal(storage.load().revision, 2);
});

test('storage falls back to a valid backup when primary data is malformed', () => {
  const backend = new FakeStorage(); const storage = new StorageManager(backend, 'main', 'backup');
  backend.setItem('main', 'not-json'); backend.setItem('backup', JSON.stringify(createDefaultState()));
  assert.equal(storage.load().schemaVersion, 1);
});
