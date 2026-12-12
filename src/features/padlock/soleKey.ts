/** Friends or closer set the sole key directly; anyone else asks the wearer in a popup. */
import { t } from "@/i18n";
import { BaseLock } from "@/core/roles";
import { itemDisplayName, nickname } from "@/sdk/characters";
import { onPacket, sendAction, sendPacket } from "@/sdk/messaging";
import { showModal } from "@/sdk/ui/modal";
import { toasts } from "@/sdk/ui/toasts";
import { applyPlayerUpdate } from "./actions";
import { SelfSoleKeyRequestMessage, SoleKeyAnswerMessage } from "./dto";
import { getPadlockSettings, hasKeyToPadlock, isSelfPlaced, playerLocks } from "./registry";

type Group = AssetGroupItemName;
type Answer = SoleKeyAnswerMessage["answer"];

const PACKET = "soleKeyAnswer";
const SELF_REQUEST_PACKET = "requestSelfSoleKey";

/** Senders with a request on screen. */
const open = new Set<number>();
/** Refused padlocks: the same sender is not asked again. */
const refused = new Set<string>();
const selfRequestOpen = new Set<string>();
const refusedSelfRequests = new Set<string>();

const padlockId = (sender: number, group: Group) => `${sender}:${group}:${playerLocks()[group]?.placedAt ?? ""}`;

/** Same padlock, still placed by the sender, sole key still off. */
function stillAsked(sender: number, group: Group, id: string): boolean {
    const entry = playerLocks()[group];
    return !!entry && entry.owner === sender && padlockId(sender, group) === id && !getPadlockSettings(Player, group)?.soleKey;
}

function answer(target: number, value: Answer): void {
    sendPacket<SoleKeyAnswerMessage>(PACKET, { answer: value, targetMemberNumber: target }, target);
}

export function askSoleKeyConsent(sender: Character, groups: readonly Group[]): void {
    const member = sender.MemberNumber;
    if (typeof member !== "number" || member === Player.MemberNumber) return;
    const asked = groups.filter((group) => !refused.has(padlockId(member, group)) && stillAsked(member, group, padlockId(member, group)));
    if (asked.length === 0) {
        answer(member, "refused");
        return;
    }
    if (open.has(member)) return;
    open.add(member);
    const ids = new Map(asked.map((group) => [group, padlockId(member, group)]));
    const items = asked.map((group) => {
        const item = InventoryGet(Player, group);
        return item ? itemDisplayName(item) : group;
    }).join(", ");
    answer(member, "pending");

    const finish = (accepted: boolean, remember: boolean) => {
        open.delete(member);
        if (!accepted) {
            if (remember) for (const id of ids.values()) refused.add(id);
            answer(member, "refused");
            return;
        }
        void accept(sender, ids);
    };
    showModal({
        title: t("sole_key.request_title"),
        body: [t("sole_key.request", { name: `${nickname(sender)} (${member})`, items })],
        buttons: [
            { text: t("sole_key.refuse"), variant: "secondary", onClick: () => finish(false, true) },
            { text: t("sole_key.accept"), onClick: () => finish(true, false) }
        ],
        onDismiss: () => finish(false, false)
    });
}

async function accept(sender: Character, ids: Map<Group, string>): Promise<void> {
    const member = sender.MemberNumber!;
    let done = false;
    for (const [group, id] of ids) {
        // The padlock may have changed while the popup was open.
        if (!stillAsked(member, group, id)) continue;
        await applyPlayerUpdate(group, { soleKey: true }, member);
        done = true;
    }
    answer(member, done ? "accepted" : "refused");
    if (done) sendAction(t("room.sole_key_given", { name: nickname(Player), holder: nickname(sender) }));
}

/** Requester side: toasts the wearer's answer. */

function selfRequestId(member: number, group: Group): string {
    return `${member}:${group}:${playerLocks()[group]?.placedAt ?? ""}`;
}

function selfRequestStillValid(sender: Character, group: Group, id: string): boolean {
    const member = sender.MemberNumber;
    const entry = playerLocks()[group];
    return typeof member === "number" && entry?.owner === Player.MemberNumber &&
        selfRequestId(member, group) === id && isSelfPlaced(Player, group) &&
        !getPadlockSettings(Player, group)?.soleKey && hasKeyToPadlock(group, sender, Player);
}

async function grantSelfSoleKey(sender: Character, group: Group, id: string): Promise<void> {
    const member = sender.MemberNumber;
    if (typeof member !== "number" || !selfRequestStillValid(sender, group, id)) {
        if (typeof member === "number") answer(member, "refused");
        return;
    }
    await applyPlayerUpdate(group, {
        baseLock: BaseLock.EXCLUSIVE,
        memberNumbers: [member],
        soleKey: true
    }, member);
    answer(member, "accepted");
    sendAction(t("room.sole_key_given", { name: nickname(Player), holder: nickname(sender) }));
}

function requestSelfSoleKeyConsent(sender: Character, group: Group): void {
    const member = sender.MemberNumber;
    if (typeof member !== "number" || member === Player.MemberNumber) return;
    const id = selfRequestId(member, group);
    if (!selfRequestStillValid(sender, group, id) || refusedSelfRequests.has(id)) {
        answer(member, "refused");
        return;
    }
    if (selfRequestOpen.has(id)) return;
    selfRequestOpen.add(id);
    const item = InventoryGet(Player, group);
    const itemName = item ? itemDisplayName(item) : group;
    answer(member, "pending");
    const finish = (accepted: boolean, remember: boolean) => {
        selfRequestOpen.delete(id);
        if (!accepted) {
            if (remember) refusedSelfRequests.add(id);
            answer(member, "refused");
            return;
        }
        void grantSelfSoleKey(sender, group, id);
    };
    showModal({
        title: t("sole_key.request_title"),
        body: [t("sole_key.self_request", { name: `${nickname(sender)} (${member})`, items: itemName })],
        buttons: [
            { text: t("sole_key.refuse"), variant: "secondary", onClick: () => finish(false, true) },
            { text: t("sole_key.accept"), onClick: () => finish(true, false) }
        ],
        onDismiss: () => finish(false, false)
    });
}

/** Requester side: ask a self-locked wearer to grant the sole key. */
export function requestSelfSoleKey(target: Character, group: Group): void {
    const member = target.MemberNumber;
    if (typeof member !== "number") return;
    sendPacket<SelfSoleKeyRequestMessage>(SELF_REQUEST_PACKET, {
        groupName: group,
        targetMemberNumber: member
    }, member);
}

export function registerSoleKeyPackets(): void {
    onPacket(SELF_REQUEST_PACKET, SelfSoleKeyRequestMessage, (data, sender) => {
        if (data.targetMemberNumber !== Player.MemberNumber) return;
        requestSelfSoleKeyConsent(sender, data.groupName);
    });
    onPacket(PACKET, SoleKeyAnswerMessage, (data: SoleKeyAnswerMessage, wearer: Character) => {
        if (data.targetMemberNumber !== Player.MemberNumber || !wearer) return;
        const name = nickname(wearer);
        if (data.answer === "pending") toasts.info({ message: t("sole_key.pending", { name }), duration: 5000 });
        else if (data.answer === "accepted") toasts.success({ message: t("sole_key.accepted", { name }), duration: 5000 });
        else toasts.error({ message: t("sole_key.refused", { name }), duration: 5000 });
    });
}
