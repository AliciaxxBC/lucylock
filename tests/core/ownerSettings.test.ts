import { describe, expect, it } from "vitest";
import { canSetOwnerSetting, isOwnerSettingValue, sanitizeSettingsLock, settingsLockBinds } from "@/core/ownerSettings";
import { PutRole } from "@/core/roles";

const OWNER = 200;
const LOCKER = 300;
const ctx = () => ({ isOwner: (member: number) => member === OWNER, strictLockedBy: LOCKER });

describe("canSetOwnerSetting", () => {
    it("lets the owner set supported wearer settings", () => {
        expect(canSetOwnerSetting("notifyOthers", false, OWNER, ctx())).toBe(true);
        expect(canSetOwnerSetting("antiGarble", true, OWNER, ctx())).toBe(true);
    });

    it("lets whoever locked strict mode set only the /rdress undo", () => {
        expect(canSetOwnerSetting("remoteUndo", false, LOCKER, ctx())).toBe(true);
        expect(canSetOwnerSetting("allowStrictLock", true, LOCKER, ctx())).toBe(false);
        expect(canSetOwnerSetting("remoteUndo", false, 400, ctx())).toBe(false);
    });
});

describe("settings lock", () => {
    it("binds only while that owner is still the owner", () => {
        expect(settingsLockBinds({ settingsLockedBy: OWNER }, (member) => member === OWNER)).toBe(true);
        expect(settingsLockBinds({ settingsLockedBy: OWNER }, () => false)).toBe(false);
        expect(settingsLockBinds({}, () => true)).toBe(false);
    });

    it("validates supported values and saved data", () => {
        expect(isOwnerSettingValue("antiDeafRole", PutRole.LOVER)).toBe(true);
        expect(isOwnerSettingValue("antiDeafRole", true)).toBe(false);
        expect(isOwnerSettingValue("remoteUndo", "yes")).toBe(false);
        expect(isOwnerSettingValue("notifyOthers", false)).toBe(true);
        expect(sanitizeSettingsLock({ settingsLockedBy: OWNER, settingsLockedByName: "Mistress" })).toEqual({ settingsLockedBy: OWNER, settingsLockedByName: "Mistress" });
        expect(sanitizeSettingsLock({ settingsLockedBy: "200" })).toEqual({});
    });
});
