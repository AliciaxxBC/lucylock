import test from 'node:test';
import assert from 'node:assert/strict';
import { assertValidKeyholder, canPerform } from '../.tmp/test-build/core/permissions.js';

const context = { actorMemberNumber: 200, wearerMemberNumber: 100, ownerMemberNumber: 300, soleKeyholder: 200, managers: [400] };

test('only the explicit sole keyholder can unlock', () => {
  assert.equal(canPerform('unlock', context), true);
  assert.equal(canPerform('unlock', { ...context, actorMemberNumber: 400 }), false);
  assert.equal(canPerform('unlock', { ...context, actorMemberNumber: 500 }), false);
});

test('wearer and BC owner receive no unlock exception', () => {
  assert.equal(canPerform('unlock', { ...context, actorMemberNumber: 100 }), false);
  assert.equal(canPerform('unlock', { ...context, actorMemberNumber: 300 }), false);
  assert.equal(canPerform('unlock', { ...context, actorMemberNumber: 300, soleKeyholder: 300 }), false);
  assert.equal(canPerform('manage', { ...context, actorMemberNumber: 300, managers: [300] }), false);
  assert.throws(() => assertValidKeyholder(300, 100, 300), /cannot be assigned/);
});

test('managers can manage but cannot unlock or hand off the sole key', () => {
  const manager = { ...context, actorMemberNumber: 400 };
  assert.equal(canPerform('manage', manager), true);
  assert.equal(canPerform('recover', manager), true);
  assert.equal(canPerform('handoff', manager), false);
  assert.equal(canPerform('unlock', manager), false);
});

test('malformed member numbers fail closed', () => {
  assert.equal(canPerform('unlock', { ...context, actorMemberNumber: Number.NaN }), false);
  assert.equal(canPerform('handoff', { ...context, soleKeyholder: -1 }), false);
});
