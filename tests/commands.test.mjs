import test from 'node:test';
import assert from 'node:assert/strict';
import { blockedLucyCommand, commandName } from '../.tmp/test-build/core/commands.js';

const resolve = token => ({ self: 100, me: 100, Lucy: 100, Alex: 200 }[token] ?? (/^\d+$/.test(token) ? Number(token) : null));

test('blocks release and removal commands aimed at the wearer', () => {
  assert.equal(blockedLucyCommand('/free self', true, 100, resolve), '/free');
  assert.equal(blockedLucyCommand('/unlock', true, 100, resolve), '/unlock');
  assert.equal(blockedLucyCommand('/release Lucy', true, 100, resolve), '/release');
});

test('does not block targeted commands aimed at another known member', () => {
  assert.equal(blockedLucyCommand('/free Alex', true, 100, resolve), null);
  assert.equal(blockedLucyCommand('/unlock 200', true, 100, resolve), null);
});

test('unknown targets fail closed, but commands are ignored when no lock is active', () => {
  assert.equal(blockedLucyCommand('/free someone-not-in-room', true, 100, resolve), '/free');
  assert.equal(blockedLucyCommand('/free self', false, 100, resolve), null);
});

test('official safeword is never blocked; forced room exits only when BC denies leaving', () => {
  assert.equal(blockedLucyCommand('/safeword', true, 100, resolve, () => false), null);
  assert.equal(blockedLucyCommand('/quit', true, 100, resolve, () => true), null);
  assert.equal(blockedLucyCommand('/quit', true, 100, resolve, () => false), '/quit');
});

test('command parser recognises only the leading command token', () => {
  assert.equal(commandName('  /TOTALRELEASE self  '), '/totalrelease');
  assert.equal(commandName('hello there'), null);
});
