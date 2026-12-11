import test from 'node:test';
import assert from 'node:assert/strict';
import { HiddenMessaging } from '../.tmp/test-build/platform/HiddenMessaging.js';

test('hidden messaging registers one handler, swallows Lucy packets, and targets sends', () => {
  const previous = {
    register: globalThis.ChatRoomRegisterMessageHandler,
    send: globalThis.ServerSend,
    inRoom: globalThis.ServerPlayerIsInChatRoom
  };
  let registered = 0;
  let callback;
  const sent = [];
  globalThis.ChatRoomRegisterMessageHandler = config => { registered++; callback = config.Callback; };
  globalThis.ServerSend = (...args) => sent.push(args);
  globalThis.ServerPlayerIsInChatRoom = () => true;
  try {
    const messaging = new HiddenMessaging();
    let received = null;
    messaging.on('test:packet', (data, sender) => { received = { data, sender: sender.MemberNumber }; });
    messaging.start(); messaging.stop(); messaging.start();
    assert.equal(registered, 1);
    assert.equal(callback({ Type: 'Hidden', Content: 'LUCY_LOCK', Dictionary: [{ Tag: 'LucyLockPacket', Name: 'test:packet', Data: { value: 7 } }] }, { MemberNumber: 400, IsPlayer: () => false }), true);
    assert.deepEqual(received, { data: { value: 7 }, sender: 400 });
    assert.equal(callback({ Type: 'Hidden', Content: 'LUCY_LOCK', Dictionary: [{ Tag: 'LucyLockPacket', Name: 'test:packet', Data: 'bad' }] }, { MemberNumber: 400, IsPlayer: () => false }), true);
    assert.equal(messaging.send('test:out', { hello: 'world' }, 400), true);
    assert.equal(sent[0][0], 'ChatRoomChat');
    assert.equal(sent[0][1].Target, 400);
    messaging.stop();
  } finally {
    if (previous.register === undefined) delete globalThis.ChatRoomRegisterMessageHandler; else globalThis.ChatRoomRegisterMessageHandler = previous.register;
    if (previous.send === undefined) delete globalThis.ServerSend; else globalThis.ServerSend = previous.send;
    if (previous.inRoom === undefined) delete globalThis.ServerPlayerIsInChatRoom; else globalThis.ServerPlayerIsInChatRoom = previous.inRoom;
  }
});
