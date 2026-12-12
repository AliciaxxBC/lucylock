import test from 'node:test';
import assert from 'node:assert/strict';
import { BondageClubAdapter } from '../.tmp/test-build/platform/BondageClubAdapter.js';
import { BC_BASE_LOCK } from '../.tmp/test-build/platform/LucyLockConstants.js';

function makeGame() {
  const item = {
    Asset: { Name: 'Harness', Group: { Name: 'ItemTorso' } },
    Color: ['Default'],
    Craft: null,
    Property: { TypeRecord: 'harness', Effect: ['Blind'] }
  };
  const player = { MemberNumber: 100, Name: 'Lucy Test', Ownership: { MemberNumber: 300 }, ExtensionSettings: {}, AssetFamily: 'Female3DCG', Appearance: [item] };
  const game = {
    Player: player,
    AssetGroupGet: (_family, group) => group === 'ItemTorso' ? { IsItem: () => true } : null,
    InventoryGet: (character, group) => character.Appearance.find(entry => entry.Asset.Group.Name === group) ?? null,
    ItemPropertiesCompress: current => structuredClone(current.Property ?? {}),
    InventoryLock: (character, group, _lock, by) => {
      const current = character.Appearance.find(entry => entry.Asset.Group.Name === group);
      current.Property.LockedBy = BC_BASE_LOCK;
      current.Property.LockMemberNumber = by;
      current.Property.Effect = [...current.Property.Effect, 'Lock'];
    },
    ValidationSanitizeLock: () => undefined,
    ValidationSanitizeProperties: () => undefined,
    ServerBundledItemToAppearanceItem: (_family, bundle) => ({
      Asset: { Name: bundle.Name, Group: { Name: bundle.Group } },
      Color: structuredClone(bundle.Color), Craft: structuredClone(bundle.Craft), Property: structuredClone(bundle.Property)
    }),
    ServerPlayerIsInChatRoom: () => false,
    ServerPlayerAppearanceSync: () => undefined,
    CharacterRefresh: () => undefined
  };
  return { game, player };
}

test('adapter snapshots, applies, hands off, and restores a validated native lock', () => {
  const { game, player } = makeGame();
  const adapter = new BondageClubAdapter(game);
  assert.equal(adapter.playerCanInteract(), false);
  game.Player.CanInteract = () => true;
  assert.equal(adapter.playerCanInteract(), true);
  assert.equal(adapter.isItemGroup('ItemTorso'), true);
  assert.equal(adapter.isItemGroup('Hair'), false);
  const original = adapter.snapshotItem('ItemTorso');
  adapter.applyLucyLock('ItemTorso', 200);
  const lockedSnapshot = adapter.snapshotLockedItem('ItemTorso');
  const record = { itemGroup: 'ItemTorso', itemName: 'Harness', soleKeyholder: 200, itemSnapshot: lockedSnapshot };
  assert.equal(adapter.isIntact(record), true);
  assert.equal(adapter.updateLockKeyholder(record, 250), true);
  assert.equal(player.Appearance[0].Property.LockMemberNumber, 250);
  assert.equal(adapter.isIntact({ ...record, soleKeyholder: 250 }), true);

  assert.equal(adapter.restoreLockedItem({ ...record, soleKeyholder: 250, itemSnapshot: original }), true);
  assert.equal(adapter.isIntact({ ...record, soleKeyholder: 250, itemSnapshot: original }), true);
});

test('adapter recognises a clean item as a legitimate native unlock', () => {
  const { game } = makeGame();
  const adapter = new BondageClubAdapter(game);
  const original = adapter.snapshotItem('ItemTorso');
  adapter.applyLucyLock('ItemTorso', 200);
  const item = adapter.getSlot('ItemTorso');
  delete item.Property.LockedBy;
  delete item.Property.LockMemberNumber;
  delete item.Property.LucyLock;
  item.Property.Effect = item.Property.Effect.filter(effect => effect !== 'Lock');
  assert.equal(adapter.isLegitimateUnlock({ itemGroup: 'ItemTorso', itemName: 'Harness', itemSnapshot: original }), true);
});

test('adapter distinguishes an unavailable slot API from a genuinely missing item', () => {
  const { game } = makeGame();
  const adapter = new BondageClubAdapter(game);
  const snapshot = adapter.snapshotItem('ItemTorso');
  adapter.applyLucyLock('ItemTorso', 200);
  const lockedSnapshot = adapter.snapshotLockedItem('ItemTorso');
  const record = { itemGroup: 'ItemTorso', itemName: 'Harness', soleKeyholder: 200, itemSnapshot: lockedSnapshot };

  game.InventoryGet = () => { throw new Error('temporary API failure'); };
  assert.deepEqual(adapter.inspectLock(record), { available: false, intact: false });
  assert.equal(adapter.isIntact(record), false);
  assert.equal(adapter.isLegitimateUnlock({ itemGroup: 'ItemTorso', itemName: 'Harness', itemSnapshot: snapshot }), false);

  game.InventoryGet = () => null;
  assert.deepEqual(adapter.inspectLock(record), { available: true, intact: false });
});

test('adapter records the applier independently from the sole keyholder', () => {
  const { game } = makeGame();
  const adapter = new BondageClubAdapter(game);
  adapter.applyLucyLock('ItemTorso', 200, 250);
  const item = adapter.getSlot('ItemTorso');
  assert.equal(item.Property.LockMemberNumber, 200);
  assert.equal(item.Property.LucyAppliedBy, 250);

  const snapshot = adapter.snapshotLockedItem('ItemTorso');
  assert.equal(snapshot.property.LucyAppliedBy, undefined);
});

test('adapter preserves applier identity when rebuilding a locked item', () => {
  const { game } = makeGame();
  const adapter = new BondageClubAdapter(game);
  const snapshot = adapter.snapshotItem('ItemTorso');
  adapter.applyLucyLock('ItemTorso', 200, 250);
  const record = {
    itemGroup: 'ItemTorso',
    itemName: 'Harness',
    soleKeyholder: 200,
    appliedBy: 250,
    itemSnapshot: snapshot
  };
  assert.equal(adapter.restoreLockedItem(record), true);
  assert.equal(adapter.getSlot('ItemTorso').Property.LucyAppliedBy, 250);
});
