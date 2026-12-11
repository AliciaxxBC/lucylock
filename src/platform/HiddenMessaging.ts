import type { MemberNumber } from "../core/types.js";

const MOD_KEY = "LUCY_LOCK";
const PACKET_TAG = "LucyLockPacket";
const HANDLER_PRIORITY = -500;

type PacketHandler = (data: Record<string, unknown>, sender: any) => void | Promise<void>;
type Message = { Type: "Hidden"; Content: string; Target?: number; Dictionary: Array<{ Tag: string; Name: string; Data: unknown }> };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function validMember(value: unknown): value is MemberNumber {
  return Number.isSafeInteger(value) && Number(value) > 0;
}

/** Uses BC's hidden-chat message channel; packets are swallowed before they enter visible room chat. */
export class HiddenMessaging {
  private readonly handlers = new Map<string, Set<PacketHandler>>();
  private registered = false;
  private enabled = false;
  private readonly onMessage = (message: unknown, sender: any): boolean => {
    if (!this.enabled) return false;
    if (!isRecord(message) || message.Type !== "Hidden" || message.Content !== MOD_KEY || !Array.isArray(message.Dictionary)) return false;
    const packet = message.Dictionary.find((entry: unknown) => isRecord(entry) && entry.Tag === PACKET_TAG);
    if (!isRecord(packet)) return false;
    // Once the Lucy marker is recognised, swallow malformed payloads too;
    // otherwise a broken/old Lucy packet would leak into visible chat.
    if (typeof packet.Name !== "string" || packet.Name.length < 1 || packet.Name.length > 64 || !isRecord(packet.Data)) return true;
    const senderNumber = sender?.MemberNumber;
    if (!validMember(senderNumber) || sender?.IsPlayer?.()) return true;
    for (const handler of [...(this.handlers.get(packet.Name) ?? [])]) {
      try {
        const result = handler(packet.Data, sender);
        if (result instanceof Promise) void result.catch(error => console.error(`[Lucy Lock] Packet ${packet.Name} failed.`, error));
      } catch (error) {
        console.error(`[Lucy Lock] Packet ${packet.Name} failed.`, error);
      }
    }
    return true;
  };

  start(): void {
    if (!this.registered) {
      if (typeof (globalThis as any).ChatRoomRegisterMessageHandler !== "function") {
        throw new Error("Bondage Club hidden-message handler is unavailable.");
      }
      (globalThis as any).ChatRoomRegisterMessageHandler({
        Description: "Lucy Lock private room packets",
        Priority: HANDLER_PRIORITY,
        Callback: this.onMessage
      });
      this.registered = true;
    }
    this.enabled = true;
  }

  stop(): void {
    // BC does not expose a documented message-handler removal API. Keep the
    // single registered callback dormant instead of registering duplicates.
    this.enabled = false;
  }

  on(name: string, handler: PacketHandler): () => void {
    const list = this.handlers.get(name) ?? new Set<PacketHandler>();
    list.add(handler);
    this.handlers.set(name, list);
    return () => {
      list.delete(handler);
      if (list.size === 0) this.handlers.delete(name);
    };
  }

  send(name: string, data: Record<string, unknown>, target?: MemberNumber): boolean {
    if (!this.enabled || typeof (globalThis as any).ServerSend !== "function" ||
      typeof (globalThis as any).ServerPlayerIsInChatRoom !== "function" || !(globalThis as any).ServerPlayerIsInChatRoom()) return false;
    if (target !== undefined && !validMember(target)) return false;
    const message: Message = {
      Type: "Hidden",
      Content: MOD_KEY,
      Dictionary: [{ Tag: PACKET_TAG, Name: name, Data: data }]
    };
    if (target !== undefined) message.Target = target;
    (globalThis as any).ServerSend("ChatRoomChat", message);
    return true;
  }
}
