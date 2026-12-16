import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { MOD_KEY, MOD_NAME, PADLOCK_ASSET_NAME, STRICT_MARK_KEY } from "@/config";
import { decodePacket, encodePacket, PACKET_TAG, REQUEST_PACKET, RESPONSE_PACKET } from "@/sdk/protocol";

const source = (relative: string) => readFileSync(new URL(relative, import.meta.url), "utf8");

describe("Lucy Lock namespace isolation", () => {
    it("keeps the existing Lucy storage, asset and strict marker identifiers", () => {
        expect(MOD_NAME).toBe("Lucy Lock");
        expect(MOD_KEY).toBe("LUCY_LOCK");
        expect(PADLOCK_ASSET_NAME).toBe("LucyLock");
        expect(STRICT_MARK_KEY).toBe("LucyLockStrict");
    });

    it("uses a Lucy-specific hidden packet tag and reserved message names", () => {
        expect(PACKET_TAG).toBe("LucyLockPacket");
        expect(REQUEST_PACKET).toBe("lucylock_request");
        expect(RESPONSE_PACKET).toBe("lucylock_response");

        const message = encodePacket(MOD_KEY, { name: "isolation_probe", data: { value: 1 } });
        expect(message.Content).toBe("LUCY_LOCK");
        expect(decodePacket("LUCY_LOCK", message)).toEqual({ name: "isolation_probe", data: { value: 1 } });
        expect(decodePacket("ULTIMATE_PADLOCK", message)).toBeNull();
    });

    it("does not reuse Divine Padlock stylesheet or toast identifiers", () => {
        const styles = source("../../src/sdk/ui/styles.ts");
        const toasts = source("../../src/sdk/ui/toasts.ts");
        expect(styles).toContain('const STYLE_ID = "ll-sdk-styles"');
        expect(styles).not.toMatch(/(^|[^a-z])--?up-/m);
        expect(styles).not.toContain(".up-");
        expect(toasts).toContain('const CONTAINER_ID = "ll-toasts"');
        expect(toasts).not.toContain("up-toasts");
    });

    it("registers Lucy-only command tags", () => {
        const sources = [
            source("../../src/features/padlock/dlock.ts"),
            source("../../src/features/padlock/strict.ts"),
            source("../../src/features/remoteControl/index.ts"),
            source("../../src/features/commandHelp.ts")
        ].join("\n");
        expect(sources).toContain('Tag: "lucydlock"');
        expect(sources).toContain('Tag: "lucystrict"');
        expect(sources).toContain('Tag: "lucyrdress"');
        expect(sources).not.toContain('Tag: "dlock"');
        expect(sources).not.toContain('Tag: "strict"');
        expect(sources).not.toContain('Tag: "rdress"');
    });
});
