"use strict";
(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // node_modules/bondage-club-mod-sdk/dist/bcmodsdk.js
  var require_bcmodsdk = __commonJS({
    "node_modules/bondage-club-mod-sdk/dist/bcmodsdk.js"(exports) {
      var bcModSdk2 = (function() {
        "use strict";
        const o = "1.2.0";
        function e(o2) {
          alert("Mod ERROR:\n" + o2);
          const e2 = new Error(o2);
          throw console.error(e2), e2;
        }
        const t = new TextEncoder();
        function n(o2) {
          return !!o2 && "object" == typeof o2 && !Array.isArray(o2);
        }
        function r(o2) {
          const e2 = /* @__PURE__ */ new Set();
          return o2.filter(((o3) => !e2.has(o3) && e2.add(o3)));
        }
        const i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Set();
        function c(o2) {
          a.has(o2) || (a.add(o2), console.warn(o2));
        }
        function s(o2) {
          const e2 = [], t2 = /* @__PURE__ */ new Map(), n2 = /* @__PURE__ */ new Set();
          for (const r3 of f.values()) {
            const i3 = r3.patching.get(o2.name);
            if (i3) {
              e2.push(...i3.hooks);
              for (const [e3, a2] of i3.patches.entries()) t2.has(e3) && t2.get(e3) !== a2 && c(`ModSDK: Mod '${r3.name}' is patching function ${o2.name} with same pattern that is already applied by different mod, but with different pattern:
Pattern:
${e3}
Patch1:
${t2.get(e3) || ""}
Patch2:
${a2}`), t2.set(e3, a2), n2.add(r3.name);
            }
          }
          e2.sort(((o3, e3) => e3.priority - o3.priority));
          const r2 = (function(o3, e3) {
            if (0 === e3.size) return o3;
            let t3 = o3.toString().replaceAll("\r\n", "\n");
            for (const [n3, r3] of e3.entries()) t3.includes(n3) || c(`ModSDK: Patching ${o3.name}: Patch ${n3} not applied`), t3 = t3.replaceAll(n3, r3);
            return (0, eval)(`(${t3})`);
          })(o2.original, t2);
          let i2 = function(e3) {
            var t3, i3;
            const a2 = null === (i3 = (t3 = m.errorReporterHooks).hookChainExit) || void 0 === i3 ? void 0 : i3.call(t3, o2.name, n2), c2 = r2.apply(this, e3);
            return null == a2 || a2(), c2;
          };
          for (let t3 = e2.length - 1; t3 >= 0; t3--) {
            const n3 = e2[t3], r3 = i2;
            i2 = function(e3) {
              var t4, i3;
              const a2 = null === (i3 = (t4 = m.errorReporterHooks).hookEnter) || void 0 === i3 ? void 0 : i3.call(t4, o2.name, n3.mod), c2 = n3.hook.apply(this, [e3, (o3) => {
                if (1 !== arguments.length || !Array.isArray(e3)) throw new Error(`Mod ${n3.mod} failed to call next hook: Expected args to be array, got ${typeof o3}`);
                return r3.call(this, o3);
              }]);
              return null == a2 || a2(), c2;
            };
          }
          return { hooks: e2, patches: t2, patchesSources: n2, enter: i2, final: r2 };
        }
        function l(o2, e2 = false) {
          let r2 = i.get(o2);
          if (r2) e2 && (r2.precomputed = s(r2));
          else {
            let e3 = window;
            const a2 = o2.split(".");
            for (let t2 = 0; t2 < a2.length - 1; t2++) if (e3 = e3[a2[t2]], !n(e3)) throw new Error(`ModSDK: Function ${o2} to be patched not found; ${a2.slice(0, t2 + 1).join(".")} is not object`);
            const c2 = e3[a2[a2.length - 1]];
            if ("function" != typeof c2) throw new Error(`ModSDK: Function ${o2} to be patched not found`);
            const l2 = (function(o3) {
              let e4 = -1;
              for (const n2 of t.encode(o3)) {
                let o4 = 255 & (e4 ^ n2);
                for (let e5 = 0; e5 < 8; e5++) o4 = 1 & o4 ? -306674912 ^ o4 >>> 1 : o4 >>> 1;
                e4 = e4 >>> 8 ^ o4;
              }
              return ((-1 ^ e4) >>> 0).toString(16).padStart(8, "0").toUpperCase();
            })(c2.toString().replaceAll("\r\n", "\n")), d2 = { name: o2, original: c2, originalHash: l2 };
            r2 = Object.assign(Object.assign({}, d2), { precomputed: s(d2), router: () => {
            }, context: e3, contextProperty: a2[a2.length - 1] }), r2.router = /* @__PURE__ */ (function(o3) {
              return function(...e4) {
                return o3.precomputed.enter.apply(this, [e4]);
              };
            })(r2), i.set(o2, r2), e3[r2.contextProperty] = r2.router;
          }
          return r2;
        }
        function d() {
          for (const o2 of i.values()) o2.precomputed = s(o2);
        }
        function p() {
          const o2 = /* @__PURE__ */ new Map();
          for (const [e2, t2] of i) o2.set(e2, { name: e2, original: t2.original, originalHash: t2.originalHash, sdkEntrypoint: t2.router, currentEntrypoint: t2.context[t2.contextProperty], hookedByMods: r(t2.precomputed.hooks.map(((o3) => o3.mod))), patchedByMods: Array.from(t2.precomputed.patchesSources) });
          return o2;
        }
        const f = /* @__PURE__ */ new Map();
        function u(o2) {
          f.get(o2.name) !== o2 && e(`Failed to unload mod '${o2.name}': Not registered`), f.delete(o2.name), o2.loaded = false, d();
        }
        function g(o2, t2) {
          o2 && "object" == typeof o2 || e("Failed to register mod: Expected info object, got " + typeof o2), "string" == typeof o2.name && o2.name || e("Failed to register mod: Expected name to be non-empty string, got " + typeof o2.name);
          let r2 = `'${o2.name}'`;
          "string" == typeof o2.fullName && o2.fullName || e(`Failed to register mod ${r2}: Expected fullName to be non-empty string, got ${typeof o2.fullName}`), r2 = `'${o2.fullName} (${o2.name})'`, "string" != typeof o2.version && e(`Failed to register mod ${r2}: Expected version to be string, got ${typeof o2.version}`), o2.repository || (o2.repository = void 0), void 0 !== o2.repository && "string" != typeof o2.repository && e(`Failed to register mod ${r2}: Expected repository to be undefined or string, got ${typeof o2.version}`), null == t2 && (t2 = {}), t2 && "object" == typeof t2 || e(`Failed to register mod ${r2}: Expected options to be undefined or object, got ${typeof t2}`);
          const i2 = true === t2.allowReplace, a2 = f.get(o2.name);
          a2 && (a2.allowReplace && i2 || e(`Refusing to load mod ${r2}: it is already loaded and doesn't allow being replaced.
Was the mod loaded multiple times?`), u(a2));
          const c2 = (o3) => {
            let e2 = g2.patching.get(o3.name);
            return e2 || (e2 = { hooks: [], patches: /* @__PURE__ */ new Map() }, g2.patching.set(o3.name, e2)), e2;
          }, s2 = (o3, t3) => (...n2) => {
            var i3, a3;
            const c3 = null === (a3 = (i3 = m.errorReporterHooks).apiEndpointEnter) || void 0 === a3 ? void 0 : a3.call(i3, o3, g2.name);
            g2.loaded || e(`Mod ${r2} attempted to call SDK function after being unloaded`);
            const s3 = t3(...n2);
            return null == c3 || c3(), s3;
          }, p2 = { unload: s2("unload", (() => u(g2))), hookFunction: s2("hookFunction", ((o3, t3, n2) => {
            "string" == typeof o3 && o3 || e(`Mod ${r2} failed to patch a function: Expected function name string, got ${typeof o3}`);
            const i3 = l(o3), a3 = c2(i3);
            "number" != typeof t3 && e(`Mod ${r2} failed to hook function '${o3}': Expected priority number, got ${typeof t3}`), "function" != typeof n2 && e(`Mod ${r2} failed to hook function '${o3}': Expected hook function, got ${typeof n2}`);
            const s3 = { mod: g2.name, priority: t3, hook: n2 };
            return a3.hooks.push(s3), d(), () => {
              const o4 = a3.hooks.indexOf(s3);
              o4 >= 0 && (a3.hooks.splice(o4, 1), d());
            };
          })), patchFunction: s2("patchFunction", ((o3, t3) => {
            "string" == typeof o3 && o3 || e(`Mod ${r2} failed to patch a function: Expected function name string, got ${typeof o3}`);
            const i3 = l(o3), a3 = c2(i3);
            n(t3) || e(`Mod ${r2} failed to patch function '${o3}': Expected patches object, got ${typeof t3}`);
            for (const [n2, i4] of Object.entries(t3)) "string" == typeof i4 ? a3.patches.set(n2, i4) : null === i4 ? a3.patches.delete(n2) : e(`Mod ${r2} failed to patch function '${o3}': Invalid format of patch '${n2}'`);
            d();
          })), removePatches: s2("removePatches", ((o3) => {
            "string" == typeof o3 && o3 || e(`Mod ${r2} failed to patch a function: Expected function name string, got ${typeof o3}`);
            const t3 = l(o3);
            c2(t3).patches.clear(), d();
          })), callOriginal: s2("callOriginal", ((o3, t3, n2) => {
            "string" == typeof o3 && o3 || e(`Mod ${r2} failed to call a function: Expected function name string, got ${typeof o3}`);
            const i3 = l(o3);
            return Array.isArray(t3) || e(`Mod ${r2} failed to call a function: Expected args array, got ${typeof t3}`), i3.original.apply(null != n2 ? n2 : globalThis, t3);
          })), getOriginalHash: s2("getOriginalHash", ((o3) => {
            "string" == typeof o3 && o3 || e(`Mod ${r2} failed to get hash: Expected function name string, got ${typeof o3}`);
            return l(o3).originalHash;
          })) }, g2 = { name: o2.name, fullName: o2.fullName, version: o2.version, repository: o2.repository, allowReplace: i2, api: p2, loaded: true, patching: /* @__PURE__ */ new Map() };
          return f.set(o2.name, g2), Object.freeze(p2);
        }
        function h() {
          const o2 = [];
          for (const e2 of f.values()) o2.push({ name: e2.name, fullName: e2.fullName, version: e2.version, repository: e2.repository });
          return o2;
        }
        let m;
        const y = void 0 === window.bcModSdk ? window.bcModSdk = (function() {
          const e2 = { version: o, apiVersion: 1, registerMod: g, getModsInfo: h, getPatchingInfo: p, errorReporterHooks: Object.seal({ apiEndpointEnter: null, hookEnter: null, hookChainExit: null }) };
          return m = e2, Object.freeze(e2);
        })() : (n(window.bcModSdk) || e("Failed to init Mod SDK: Name already in use"), 1 !== window.bcModSdk.apiVersion && e(`Failed to init Mod SDK: Different version already loaded ('1.2.0' vs '${window.bcModSdk.version}')`), window.bcModSdk.version !== o && alert(`Mod SDK warning: Loading different but compatible versions ('1.2.0' vs '${window.bcModSdk.version}')
One of mods you are using is using an old version of SDK. It will work for now but please inform author to update`), window.bcModSdk);
        return "undefined" != typeof exports && (Object.defineProperty(exports, "__esModule", { value: true }), exports.default = y), y;
      })();
    }
  });

  // src/config.ts
  var APP_NAME = "Lucy Lock";
  var APP_VERSION = "0.2.9";
  var STORAGE_KEY = "lucy-lock.state.v1";
  var STORAGE_BACKUP_KEY = "lucy-lock.state.backup.v1";
  var WATCHDOG_INTERVAL_MS = 2e3;
  var WATCHDOG_WINDOW_MS = 6e4;
  var WATCHDOG_MAX_REPAIRS = 3;
  var WATCHDOG_COOLDOWN_MS = 3e4;
  var HANDOFF_DEFAULT_TTL_MS = 5 * 6e4;
  var HANDOFF_MAX_TTL_MS = 24 * 60 * 6e4;
  var AUDIT_MAX_EVENTS = 300;

  // src/core/integrity.ts
  function canonical(value) {
    if (value === null || typeof value !== "object") return JSON.stringify(value);
    if (Array.isArray(value)) return `[${value.map(canonical).join(",")}]`;
    const entries = Object.entries(value).sort(([a], [b]) => a.localeCompare(b));
    return `{${entries.map(([key, item]) => `${JSON.stringify(key)}:${canonical(item)}`).join(",")}}`;
  }
  function stableStringify(value) {
    return canonical(value);
  }
  async function sha256Hex(value, provider = globalThis.crypto) {
    if (!provider?.subtle) throw new Error("Web Crypto SHA-256 is unavailable.");
    const bytes = new TextEncoder().encode(value);
    const digest = await provider.subtle.digest("SHA-256", bytes);
    return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
  }

  // src/features/FeatureRegistry.ts
  var FeatureRegistry = class {
    features = /* @__PURE__ */ new Map();
    register(feature) {
      if (!feature.id.trim() || this.features.has(feature.id)) throw new Error(`Invalid or duplicate feature id: ${feature.id}`);
      this.features.set(feature.id, feature);
    }
    list() {
      return [...this.features.values()];
    }
    get(id) {
      return this.features.get(id) ?? null;
    }
  };

  // src/core/auditLog.ts
  async function appendAudit(state, input) {
    const previousHash = state.audit.at(-1)?.hash ?? state.auditAnchor;
    const core = {
      id: globalThis.crypto.randomUUID(),
      at: input.at ?? Date.now(),
      kind: input.kind,
      actor: input.actor ?? null,
      target: input.target ?? null,
      lockId: input.lockId ?? null,
      detail: (input.detail ?? "").slice(0, 240),
      previousHash
    };
    const event = { ...core, hash: await sha256Hex(stableStringify(core)) };
    const audit = [...state.audit, event];
    let auditAnchor = state.auditAnchor;
    if (audit.length > AUDIT_MAX_EVENTS) {
      const removed = audit.splice(0, audit.length - AUDIT_MAX_EVENTS);
      auditAnchor = removed.at(-1)?.hash ?? auditAnchor;
    }
    return { ...state, revision: state.revision + 1, audit, auditAnchor };
  }
  async function verifyAuditChain(state) {
    let previousHash = state.auditAnchor;
    for (const event of state.audit) {
      if (event.previousHash !== previousHash) return false;
      const { hash, ...core } = event;
      const expected = await sha256Hex(stableStringify(core));
      if (hash !== expected) return false;
      previousHash = hash;
    }
    return true;
  }

  // src/core/permissions.ts
  function isValidMemberNumber(value) {
    return typeof value === "number" && Number.isSafeInteger(value) && value > 0;
  }
  function canPerform(action, context) {
    const actor = context.actorMemberNumber;
    if (!isValidMemberNumber(actor) || !isValidMemberNumber(context.wearerMemberNumber)) return false;
    if (!isValidMemberNumber(context.soleKeyholder)) return false;
    if (action === "inspect") return true;
    if (actor === context.wearerMemberNumber) return action === "manage";
    const isOwner = context.ownerMemberNumber !== null && actor === context.ownerMemberNumber;
    if (isOwner) return false;
    if (action === "unlock" || action === "handoff") return actor === context.soleKeyholder;
    if (actor === context.soleKeyholder) return true;
    return context.managers.includes(actor);
  }
  function assertValidKeyholder(candidate, wearer, owner) {
    if (!isValidMemberNumber(candidate)) throw new Error("Keyholder must be a valid member number.");
    if (candidate === wearer) throw new Error("The wearer cannot be their own sole keyholder.");
    if (owner !== null && candidate === owner) {
      throw new Error("The Bondage Club owner cannot be assigned the Lucy Lock key.");
    }
  }

  // src/core/lockRegistry.ts
  function defaultId() {
    if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
    throw new Error("A cryptographically secure random UUID source is required.");
  }
  function validItemGroup(value) {
    return /^Item[A-Za-z0-9]{1,40}$/.test(value);
  }
  var LockRegistry = class {
    constructor(initial = [], makeId = defaultId) {
      this.makeId = makeId;
      for (const record of initial) this.records.set(record.id, structuredClone(record));
    }
    makeId;
    records = /* @__PURE__ */ new Map();
    list() {
      return [...this.records.values()].map((record) => structuredClone(record));
    }
    get(id) {
      const record = this.records.get(id);
      return record ? structuredClone(record) : null;
    }
    createDraft(input, now = Date.now()) {
      if (!isValidMemberNumber(input.wearerMemberNumber) || !isValidMemberNumber(input.appliedBy)) {
        throw new Error("Wearer and applier must be valid member numbers.");
      }
      const owner = input.ownerMemberNumber ?? null;
      if (owner !== null && !isValidMemberNumber(owner)) throw new Error("Owner member number is invalid.");
      assertValidKeyholder(input.soleKeyholder, input.wearerMemberNumber, owner);
      if (!validItemGroup(input.itemGroup)) throw new Error("Item group must look like a Bondage Club item group (for example ItemTorso).");
      if (typeof input.itemName !== "string" || input.itemName.trim().length === 0 || input.itemName.length > 120) {
        throw new Error("Item name is required and must be 120 characters or fewer.");
      }
      const managers = [...new Set(input.managers ?? [])];
      if (managers.some((member2) => !isValidMemberNumber(member2) || member2 === input.wearerMemberNumber || member2 === owner)) {
        throw new Error("The wearer and Bondage Club owner cannot be assigned manager permissions.");
      }
      const record = {
        id: this.makeId(),
        wearerMemberNumber: input.wearerMemberNumber,
        ownerMemberNumber: owner,
        itemGroup: input.itemGroup,
        itemName: input.itemName.trim(),
        appliedBy: input.appliedBy,
        soleKeyholder: input.soleKeyholder,
        managers,
        status: "draft",
        revision: 1,
        createdAt: now,
        updatedAt: now,
        pendingHandoff: null,
        expectedFingerprint: null,
        itemSnapshot: input.itemSnapshot ? structuredClone(input.itemSnapshot) : null
      };
      this.records.set(record.id, record);
      return structuredClone(record);
    }
    discardDraft(id, actor) {
      const record = this.require(id);
      if (record.status !== "draft" || actor !== record.wearerMemberNumber) throw new Error("Only the wearer can discard an unapplied draft.");
      this.records.delete(id);
    }
    updateDraftSnapshot(id, actor, snapshot, now = Date.now()) {
      const record = this.require(id);
      if (record.status !== "draft" || actor !== record.wearerMemberNumber) {
        throw new Error("Only the wearer can update an unapplied draft snapshot.");
      }
      if (snapshot.name !== record.itemName || snapshot.group !== record.itemGroup) {
        throw new Error("The updated snapshot does not match the draft item.");
      }
      const next = { ...record, itemSnapshot: structuredClone(snapshot), revision: record.revision + 1, updatedAt: now };
      this.records.set(id, next);
      return structuredClone(next);
    }
    activate(id, actor, now = Date.now()) {
      const record = this.require(id);
      this.assertPermission("manage", record, actor);
      if (record.status !== "draft") throw new Error("Only a draft lock can be activated.");
      return this.update(record, { status: "active" }, now);
    }
    proposeHandoff(id, actor, target, now = Date.now(), ttlMs = HANDOFF_DEFAULT_TTL_MS) {
      const record = this.require(id);
      this.assertPermission("handoff", record, actor);
      if (record.status !== "active") throw new Error("Only an active lock can hand off its key.");
      if (record.pendingHandoff && now <= record.pendingHandoff.expiresAt) {
        throw new Error("A handoff invitation is already pending for this lock.");
      }
      assertValidKeyholder(target, record.wearerMemberNumber, record.ownerMemberNumber);
      if (target === record.soleKeyholder) throw new Error("That member already holds the key.");
      if (!Number.isFinite(ttlMs) || ttlMs < 1e4 || ttlMs > HANDOFF_MAX_TTL_MS) {
        throw new Error("Handoff expiry must be between 10 seconds and 24 hours.");
      }
      const pending = {
        id: this.makeId(),
        fromMemberNumber: actor,
        toMemberNumber: target,
        createdAt: now,
        expiresAt: now + ttlMs
      };
      this.update(record, { pendingHandoff: pending }, now);
      return structuredClone(pending);
    }
    acceptHandoff(id, actor, handoffId, now = Date.now()) {
      const record = this.require(id);
      const pending = record.pendingHandoff;
      if (!pending || pending.id !== handoffId) throw new Error("Handoff request does not exist.");
      if (now > pending.expiresAt) throw new Error("Handoff request expired.");
      if (actor !== pending.toMemberNumber) throw new Error("Only the invited keyholder can accept this handoff.");
      if (record.soleKeyholder !== pending.fromMemberNumber) throw new Error("The current keyholder changed; handoff was invalidated.");
      assertValidKeyholder(actor, record.wearerMemberNumber, record.ownerMemberNumber);
      return this.update(record, { soleKeyholder: actor, pendingHandoff: null }, now);
    }
    cancelHandoff(id, actor, now = Date.now()) {
      const record = this.require(id);
      const pending = record.pendingHandoff;
      if (!pending) throw new Error("There is no pending handoff.");
      if (actor !== pending.fromMemberNumber || actor !== record.soleKeyholder) {
        throw new Error("Only the current keyholder who proposed the handoff can cancel it.");
      }
      return this.update(record, { pendingHandoff: null }, now);
    }
    setManager(id, actor, manager, enabled, now = Date.now()) {
      const record = this.require(id);
      this.assertPermission("manage", record, actor);
      if (!isValidMemberNumber(manager) || manager === record.wearerMemberNumber || manager === record.ownerMemberNumber) {
        throw new Error("The wearer and Bondage Club owner cannot be assigned manager permissions.");
      }
      const managers = new Set(record.managers);
      if (enabled) managers.add(manager);
      else managers.delete(manager);
      return this.update(record, { managers: [...managers] }, now);
    }
    release(id, actor, now = Date.now()) {
      const record = this.require(id);
      this.assertPermission("unlock", record, actor);
      if (record.status !== "active" && record.status !== "quarantined") throw new Error("Only an active or quarantined lock can be released.");
      return this.update(record, { status: "released", pendingHandoff: null }, now);
    }
    releaseForSafeword(id, now = Date.now()) {
      const record = this.require(id);
      if (record.status !== "active" && record.status !== "quarantined") {
        throw new Error("Only an active or quarantined lock can be released by the official safeword.");
      }
      return this.update(record, { status: "released", pendingHandoff: null }, now);
    }
    quarantine(id, now = Date.now()) {
      const record = this.require(id);
      if (record.status !== "active") return structuredClone(record);
      return this.update(record, { status: "quarantined" }, now);
    }
    restoreTrustedSnapshot(records) {
      this.records.clear();
      for (const record of records) this.records.set(record.id, structuredClone(record));
    }
    require(id) {
      const record = this.records.get(id);
      if (!record) throw new Error(`Unknown Lucy Lock record: ${id}`);
      return record;
    }
    assertPermission(action, record, actor) {
      const allowed = canPerform(action, {
        actorMemberNumber: actor,
        wearerMemberNumber: record.wearerMemberNumber,
        ownerMemberNumber: record.ownerMemberNumber,
        soleKeyholder: record.soleKeyholder,
        managers: record.managers
      });
      if (!allowed) throw new Error(`Permission denied: ${action}.`);
    }
    update(record, patch, now) {
      const next = { ...record, ...patch, revision: record.revision + 1, updatedAt: now };
      this.records.set(record.id, next);
      return structuredClone(next);
    }
  };
  function isLockStatus(value) {
    return value === "draft" || value === "active" || value === "quarantined" || value === "released";
  }

  // src/features/padlock/index.ts
  var PadlockFeature = class {
    constructor(initial, persist, onTrustedChange = () => void 0) {
      this.persist = persist;
      this.onTrustedChange = onTrustedChange;
      this.state = structuredClone(initial);
      this.trustedState = structuredClone(initial);
      this.registry = new LockRegistry(initial.locks);
    }
    persist;
    onTrustedChange;
    state;
    trustedState;
    registry;
    getState() {
      return structuredClone({ ...this.state, locks: this.registry.list() });
    }
    listLocks() {
      return this.registry.list();
    }
    getLock(id) {
      return this.registry.get(id);
    }
    async createDraft(input, now = Date.now()) {
      const before = this.getState();
      const record = this.registry.createDraft(input, now);
      await this.commit({ kind: "lock_drafted", actor: input.appliedBy, target: input.wearerMemberNumber, lockId: record.id, detail: `${record.itemGroup}: ${record.itemName}` }, now, before);
      return record;
    }
    async updateDraftSnapshot(id, actor, snapshot, now = Date.now()) {
      const before = this.getState();
      const record = this.registry.updateDraftSnapshot(id, actor, snapshot, now);
      await this.commit({ kind: "lock_drafted", actor, target: record.wearerMemberNumber, lockId: id, detail: "Verified post-lock item snapshot saved." }, now, before);
      return record;
    }
    async discardDraft(id, actor, now = Date.now()) {
      const before = this.getState();
      this.registry.discardDraft(id, actor);
      await this.commit({ kind: "lock_draft_discarded", actor, lockId: id, detail: "Unapplied lock draft discarded." }, now, before);
    }
    async recordTamper(id, detail, repaired, now = Date.now()) {
      const record = this.registry.get(id);
      if (!record) return;
      await this.commit({ kind: repaired ? "tamper_repair" : "tamper_detected", actor: null, target: record.wearerMemberNumber, lockId: id, detail }, now);
    }
    async activate(id, actor, now = Date.now()) {
      const before = this.getState();
      const record = this.registry.activate(id, actor, now);
      await this.commit({ kind: "lock_activated", actor, target: record.wearerMemberNumber, lockId: id }, now, before);
      return record;
    }
    async proposeHandoff(id, actor, target, now = Date.now(), ttlMs) {
      const before = this.getState();
      const pending = this.registry.proposeHandoff(id, actor, target, now, ttlMs);
      await this.commit({ kind: "handoff_proposed", actor, target, lockId: id, detail: `Handoff invitation expires at ${pending.expiresAt}.` }, now, before);
      return pending;
    }
    async acceptHandoff(id, actor, handoffId, now = Date.now()) {
      const before = this.getState();
      const record = this.registry.acceptHandoff(id, actor, handoffId, now);
      await this.commit({ kind: "handoff_accepted", actor, target: record.wearerMemberNumber, lockId: id }, now, before);
      return record;
    }
    async cancelHandoff(id, actor, now = Date.now()) {
      const before = this.getState();
      const record = this.registry.cancelHandoff(id, actor, now);
      await this.commit({ kind: "handoff_cancelled", actor, lockId: id }, now, before);
      return record;
    }
    async setManager(id, actor, manager, enabled, now = Date.now()) {
      const before = this.getState();
      const record = this.registry.setManager(id, actor, manager, enabled, now);
      await this.commit({ kind: enabled ? "manager_added" : "manager_removed", actor, target: manager, lockId: id }, now, before);
      return record;
    }
    async release(id, actor, now = Date.now()) {
      const before = this.getState();
      const record = this.registry.release(id, actor, now);
      await this.commit({ kind: "lock_released", actor, target: record.wearerMemberNumber, lockId: id }, now, before);
      return record;
    }
    async releaseForSafeword(id, now = Date.now()) {
      const record = this.registry.releaseForSafeword(id, now);
      const withLocks = { ...this.state, locks: this.registry.list() };
      try {
        this.state = await appendAudit(withLocks, {
          kind: "safeword_release",
          actor: record.wearerMemberNumber,
          target: record.wearerMemberNumber,
          lockId: id,
          detail: "Released by the official Bondage Club safeword."
        });
      } catch (error) {
        this.state = { ...withLocks, revision: withLocks.revision + 1 };
        console.error("[Lucy Lock] Safeword release could not be added to the audit chain.", error);
      }
      this.trustedState = this.getState();
      let persisted = true;
      try {
        await this.persist(this.getState());
      } catch (error) {
        persisted = false;
        console.error("[Lucy Lock] Safeword release is active for this session, but saving it failed.", error);
      }
      try {
        await this.onTrustedChange();
      } catch (error) {
        console.warn("[Lucy Lock] Could not refresh the watchdog baseline after safeword release.", error);
      }
      return { record, persisted };
    }
    async recordDeniedUnlock(id, actor, detail, now = Date.now()) {
      await this.commit({ kind: "unlock_denied", actor, lockId: id, detail }, now);
    }
    async restoreLastKnownGood(now = Date.now(), detectionDetail = "Persistent state differed from the trusted snapshot.") {
      const previousState = this.getState();
      const previousTrusted = structuredClone(this.trustedState);
      this.registry.restoreTrustedSnapshot(this.trustedState.locks);
      try {
        const detected = await appendAudit(this.trustedState, {
          kind: "tamper_detected",
          at: now,
          detail: detectionDetail.slice(0, 200)
        });
        const restored = await appendAudit(detected, {
          kind: "tamper_repair",
          at: now,
          detail: "Persistent state restored from the in-memory trusted snapshot."
        });
        this.state = restored;
        await this.persist(this.getState());
        this.trustedState = this.getState();
        try {
          await this.onTrustedChange();
        } catch (error) {
          console.warn("[Lucy Lock] Watchdog baseline refresh failed after recovery.", error);
        }
        return true;
      } catch (error) {
        this.state = previousState;
        this.trustedState = previousTrusted;
        this.registry.restoreTrustedSnapshot(previousState.locks);
        throw error;
      }
    }
    async auditIsValid() {
      return verifyAuditChain(this.state);
    }
    fingerprintPayload() {
      return stableStringify({ locks: this.registry.list(), revision: this.state.revision, auditHead: this.state.audit.at(-1)?.hash ?? this.state.auditAnchor });
    }
    async commit(input, now, rollbackState = this.getState()) {
      const withLocks = { ...this.state, locks: this.registry.list() };
      this.state = await appendAudit(withLocks, { ...input, at: now });
      const snapshot = this.getState();
      try {
        await this.persist(snapshot);
      } catch (error) {
        this.state = structuredClone(rollbackState);
        this.registry.restoreTrustedSnapshot(rollbackState.locks);
        throw error;
      }
      this.trustedState = structuredClone(snapshot);
      try {
        await this.onTrustedChange();
      } catch (error) {
        console.warn("[Lucy Lock] Watchdog baseline refresh failed after a saved change.", error);
      }
    }
  };

  // src/platform/LucyLockConstants.ts
  var LUCY_PADLOCK_ASSET = "LucyLock";
  var BC_BASE_LOCK = "ExclusivePadlock";

  // src/platform/LucyItemMarker.ts
  function markLucyItem(item) {
    if (!item) return;
    item.Property ??= {};
    item.Property.LucyLock = true;
  }
  function unmarkLucyItem(item) {
    if (item?.Property) delete item.Property.LucyLock;
  }
  function isLucyItem(item) {
    return item?.Property?.LucyLock === true;
  }

  // src/platform/BondageClubAdapter.ts
  function clone(value) {
    if (value === void 0) return value;
    return JSON.parse(JSON.stringify(value));
  }
  function stripLucyLockProperties(properties) {
    const result = clone(properties);
    delete result.LockedBy;
    delete result.LockMemberNumber;
    delete result.LucyLock;
    delete result.LucyAppliedBy;
    if (Array.isArray(result.Effect)) result.Effect = result.Effect.filter((value) => value !== "Lock");
    return result;
  }
  var BondageClubAdapter = class {
    game;
    constructor(game = globalThis) {
      this.game = game;
    }
    isAvailable() {
      return !!this.game.Player && Number.isSafeInteger(this.game.Player.MemberNumber);
    }
    async waitForPlayer(timeoutMs = Number.POSITIVE_INFINITY) {
      const started = Date.now();
      while (Date.now() - started < timeoutMs) {
        if (this.isAvailable() && this.game.Player.ExtensionSettings) return;
        await new Promise((resolve) => setTimeout(resolve, 250));
      }
      throw new Error("Bondage Club player data did not become ready in time.");
    }
    playerMemberNumber() {
      const number = this.game.Player?.MemberNumber;
      return Number.isSafeInteger(number) && number > 0 ? number : null;
    }
    ownerMemberNumber() {
      const number = this.game.Player?.Ownership?.MemberNumber;
      return Number.isSafeInteger(number) && number > 0 ? number : null;
    }
    isCurrentOwner(member2) {
      try {
        const check = this.game.Player?.IsOwnedByMemberNumber;
        if (typeof check === "function") {
          const result = check.call(this.game.Player, member2);
          if (typeof result === "boolean") return result;
        }
      } catch {
      }
      return this.ownerMemberNumber() === member2;
    }
    playerName() {
      return this.game.Player?.Name ?? "Unknown player";
    }
    isInRoom() {
      try {
        return this.game.ServerPlayerIsInChatRoom?.() === true;
      } catch {
        return false;
      }
    }
    playerCanInteract() {
      try {
        const canInteract = this.game.Player?.CanInteract;
        return typeof canInteract === "function" && canInteract.call(this.game.Player) === true;
      } catch {
        return false;
      }
    }
    listEquippedSlots() {
      const appearance = this.game.Player?.Appearance;
      if (!Array.isArray(appearance)) return [];
      return appearance.map((item) => ({
        group: String(item?.Asset?.Group?.Name ?? ""),
        itemName: String(item?.Asset?.Name ?? ""),
        locked: typeof item?.Property?.LockedBy === "string" && item.Property.LockedBy.length > 0,
        lockMemberNumber: Number.isSafeInteger(item?.Property?.LockMemberNumber) ? item.Property.LockMemberNumber : null
      })).filter((item) => /^Item[A-Za-z0-9]{1,40}$/.test(item.group) && item.itemName.length > 0);
    }
    readSlot(group) {
      if (!this.game.Player || typeof this.game.InventoryGet !== "function") return { ok: false, item: null };
      try {
        return { ok: true, item: this.game.InventoryGet(this.game.Player, group) ?? null };
      } catch {
        return { ok: false, item: null };
      }
    }
    getSlot(group) {
      return this.readSlot(group).item;
    }
    isItemGroup(group) {
      const player = this.game.Player;
      if (!player || typeof this.game.AssetGroupGet !== "function") return false;
      try {
        const definition = this.game.AssetGroupGet(player.AssetFamily, group);
        return !!definition && typeof definition.IsItem === "function" && definition.IsItem() === true;
      } catch {
        return false;
      }
    }
    snapshotItem(group) {
      const item = this.getSlot(group);
      if (!item?.Asset?.Name) throw new Error(`There is no equipped item in ${group}.`);
      if (!this.isItemGroup(group)) throw new Error(`${group} is not a Bondage Club item slot.`);
      if (item.Property?.LockedBy || item.Property?.Effect?.includes?.("Lock")) throw new Error("That item is already locked.");
      return this.snapshotFromItem(item, group);
    }
    /** Captures the canonical item data after BC has validated Lucy's base lock. */
    snapshotLockedItem(group) {
      const item = this.getSlot(group);
      if (!item?.Asset?.Name || item.Property?.LockedBy !== BC_BASE_LOCK || item.Property?.LucyLock !== true || !Number.isSafeInteger(item.Property?.LockMemberNumber) || item.Property.LockMemberNumber <= 0) {
        throw new Error("The newly applied Lucy Lock item could not be verified for snapshotting.");
      }
      return this.snapshotFromItem(item, group);
    }
    snapshotFromItem(item, group) {
      const property = this.game.ItemPropertiesCompress?.(item) ?? clone(item.Property ?? {});
      const clean = stripLucyLockProperties(property);
      const snapshot = {
        name: item.Asset.Name,
        group,
        color: clone(item.Color ?? null),
        craft: clone(item.Craft ?? null),
        property: clean
      };
      if (JSON.stringify(snapshot).length > 15e4) throw new Error("The equipped item's saved data is too large to store safely.");
      return snapshot;
    }
    applyLucyLock(group, keyholder, appliedBy = keyholder) {
      const player = this.game.Player;
      const item = this.getSlot(group);
      if (!player || !item) throw new Error(`The item in ${group} is no longer equipped.`);
      if (typeof this.game.InventoryLock !== "function") throw new Error("Bondage Club's InventoryLock API is unavailable.");
      if (item.Property?.LockedBy || item.Property?.Effect?.includes?.("Lock")) throw new Error("That item is already locked.");
      this.game.InventoryLock(player, group, LUCY_PADLOCK_ASSET, keyholder);
      const locked = this.getSlot(group);
      if (!locked) throw new Error("Bondage Club did not return the locked item.");
      locked.Property ??= {};
      locked.Property.LockedBy = BC_BASE_LOCK;
      locked.Property.LockMemberNumber = keyholder;
      locked.Property.LucyAppliedBy = appliedBy;
      locked.Property.Effect = [.../* @__PURE__ */ new Set([...locked.Property.Effect ?? [], "Lock"])];
      markLucyItem(locked);
      this.validateLockedItem(locked, keyholder);
    }
    validateLockedItem(item, keyholder) {
      this.game.ValidationSanitizeLock?.(this.game.Player, item);
      this.game.ValidationSanitizeProperties?.(this.game.Player, item);
      if (item.Property?.LockedBy !== BC_BASE_LOCK || item.Property?.LockMemberNumber !== keyholder) {
        throw new Error("Bondage Club rejected the Lucy Lock padlock properties; no lock record was saved.");
      }
      markLucyItem(item);
    }
    /** Updates the native base-lock key number as part of an accepted Lucy handoff. */
    updateLockKeyholder(record, nextKeyholder, pushAppearance = true) {
      if (!Number.isSafeInteger(nextKeyholder) || nextKeyholder <= 0) return false;
      const item = this.getSlot(record.itemGroup);
      if (!item || item.Asset?.Name !== record.itemName || item.Property?.LockedBy !== BC_BASE_LOCK || item.Property?.LucyLock !== true || item.Property?.LockMemberNumber !== record.soleKeyholder) return false;
      item.Property.LockMemberNumber = nextKeyholder;
      try {
        this.validateLockedItem(item, nextKeyholder);
      } catch {
        item.Property.LockMemberNumber = record.soleKeyholder;
        try {
          this.validateLockedItem(item, record.soleKeyholder);
        } catch {
        }
        return false;
      }
      if (pushAppearance) this.refreshPlayer();
      return item.Property?.LockedBy === BC_BASE_LOCK && item.Property?.LockMemberNumber === nextKeyholder && item.Property?.LucyLock === true;
    }
    /** Distinguishes a genuine item mismatch from a transient InventoryGet failure. */
    inspectLock(record) {
      const read = this.readSlot(record.itemGroup);
      if (!read.ok) return { available: false, intact: false };
      const item = read.item;
      if (!item) return { available: true, intact: false };
      if (item.Asset?.Name !== record.itemName || !record.itemSnapshot) return { available: true, intact: false };
      if (item.Property?.LockedBy !== BC_BASE_LOCK || item.Property?.LockMemberNumber !== record.soleKeyholder || item.Property?.LucyLock !== true) {
        return { available: true, intact: false };
      }
      try {
        const currentProperty = this.game.ItemPropertiesCompress?.(item) ?? clone(item.Property ?? {});
        const clean = stripLucyLockProperties(currentProperty);
        return {
          available: true,
          intact: stableStringify(item.Color ?? null) === stableStringify(record.itemSnapshot.color) && stableStringify(item.Craft ?? null) === stableStringify(record.itemSnapshot.craft) && stableStringify(clean) === stableStringify(record.itemSnapshot.property)
        };
      } catch {
        return { available: false, intact: false };
      }
    }
    isIntact(record) {
      const result = this.inspectLock(record);
      return result.available && result.intact;
    }
    isLegitimateUnlock(record) {
      const read = this.readSlot(record.itemGroup);
      if (!read.ok) return false;
      const item = read.item;
      if (!item || item.Asset?.Name !== record.itemName || !record.itemSnapshot) return false;
      if (item.Property?.LockedBy || item.Property?.LockMemberNumber || item.Property?.Effect?.includes?.("Lock")) return false;
      try {
        const currentProperty = this.game.ItemPropertiesCompress?.(item) ?? clone(item.Property ?? {});
        const clean = stripLucyLockProperties(currentProperty);
        return stableStringify(item.Color ?? null) === stableStringify(record.itemSnapshot.color) && stableStringify(item.Craft ?? null) === stableStringify(record.itemSnapshot.craft) && stableStringify(clean) === stableStringify(record.itemSnapshot.property);
      } catch {
        return false;
      }
    }
    restoreLockedItem(record) {
      const snapshot = record.itemSnapshot;
      if (!snapshot) return false;
      const player = this.game.Player;
      if (!player || typeof this.game.ServerBundledItemToAppearanceItem !== "function") return false;
      const bundle = {
        Name: snapshot.name,
        Group: snapshot.group,
        Color: clone(snapshot.color),
        Craft: clone(snapshot.craft),
        Property: clone(snapshot.property)
      };
      let restored;
      try {
        restored = this.game.ServerBundledItemToAppearanceItem(player.AssetFamily, bundle);
      } catch {
        return false;
      }
      if (!restored || restored.Asset?.Name !== record.itemName) return false;
      restored.Property ??= {};
      restored.Property.LockedBy = BC_BASE_LOCK;
      restored.Property.LockMemberNumber = record.soleKeyholder;
      if (Number.isSafeInteger(record.appliedBy) && Number(record.appliedBy) > 0) {
        restored.Property.LucyAppliedBy = record.appliedBy;
      }
      restored.Property.Effect = [.../* @__PURE__ */ new Set([...restored.Property.Effect ?? [], "Lock"])];
      markLucyItem(restored);
      this.validateLockedItem(restored, record.soleKeyholder);
      player.Appearance = player.Appearance.filter((item) => item?.Asset?.Group?.Name !== record.itemGroup);
      player.Appearance.push(restored);
      this.refreshPlayer();
      return true;
    }
    refreshPlayer() {
      try {
        this.game.CharacterRefresh?.(this.game.Player, false);
      } catch {
      }
      this.pushAppearance();
    }
    pushAppearance() {
      try {
        if (this.isInRoom()) this.game.ChatRoomCharacterUpdate?.(this.game.Player);
        else this.game.ServerPlayerAppearanceSync?.();
      } catch (error) {
        console.error("[Lucy Lock] Could not sync restored appearance.", error);
      }
    }
    hasExtensionSettingsBridge() {
      return !!this.game.Player?.ExtensionSettings && typeof this.game.LZString?.compressToBase64 === "function" && typeof this.game.LZString?.decompressFromBase64 === "function" && typeof this.game.ServerPlayerExtensionSettingsSync === "function";
    }
  };

  // src/core/commands.ts
  var BLOCKED_COMMANDS = /* @__PURE__ */ new Set([
    "/release",
    "/totalrelease",
    "/free",
    "/unlock",
    "/untie",
    "/unrestrain",
    "/unbind",
    "/strip",
    "/removelocks",
    "/unlockall",
    "/releaseall",
    "/removecollar",
    "/escape",
    "/cheat",
    "/bcc",
    "/safeworditem",
    "/wardrobe",
    "/rdress",
    "/outfit",
    "/naked",
    "/underwear",
    "/clothes",
    "/randomize",
    "/wrobe",
    "/wimport1",
    "/wimport2",
    "/wimport3",
    "/importlooks",
    "/apppaste",
    "/dissolve",
    "/itemcolor",
    "/allcolor",
    "/solidity",
    "/resetinventory",
    "/resetdifficulty",
    "/setdevious",
    "/weaken",
    "/restrain",
    "/boost",
    "/hint",
    "/sleep",
    "/spin"
  ]);
  var EXIT_COMMANDS = /* @__PURE__ */ new Set(["/quit", "/leave", "/slowleave", "/poof", "/leaveroom", "/forceleave"]);
  var TARGETED_COMMANDS = /* @__PURE__ */ new Set([
    "/release",
    "/totalrelease",
    "/free",
    "/unlock",
    "/untie",
    "/unrestrain",
    "/unbind",
    "/strip",
    "/removelocks",
    "/unlockall",
    "/releaseall",
    "/removecollar",
    "/naked",
    "/underwear",
    "/clothes",
    "/randomize",
    "/wardrobe",
    "/rdress",
    "/wrobe",
    "/wimport1",
    "/wimport2",
    "/wimport3",
    "/allcolor"
  ]);
  function commandName(input) {
    const first = String(input ?? "").trim().toLowerCase().split(/\s+/)[0] ?? "";
    return first.startsWith("/") && first.length > 1 ? first : null;
  }
  function blockedLucyCommand(input, hasActiveLucyLock, selfMemberNumber, resolveTargetMember, canLeaveRoom = () => true) {
    if (!hasActiveLucyLock || !Number.isSafeInteger(selfMemberNumber) || selfMemberNumber === null || selfMemberNumber <= 0) return null;
    const command = commandName(input);
    if (!command) return null;
    if (EXIT_COMMANDS.has(command)) return canLeaveRoom() ? null : command;
    if (!BLOCKED_COMMANDS.has(command)) return null;
    if (TARGETED_COMMANDS.has(command)) {
      const words = String(input ?? "").trim().split(/\s+/);
      const token = words[1];
      if (token) {
        const target = resolveTargetMember(token);
        if (target !== null && target !== selfMemberNumber) return null;
      }
    }
    return command;
  }

  // src/platform/HiddenMessaging.ts
  var MOD_KEY = "LUCY_LOCK";
  var PACKET_TAG = "LucyLockPacket";
  var HANDLER_PRIORITY = -500;
  function isRecord(value) {
    return typeof value === "object" && value !== null && !Array.isArray(value);
  }
  function validMember(value) {
    return Number.isSafeInteger(value) && Number(value) > 0;
  }
  var HiddenMessaging = class {
    handlers = /* @__PURE__ */ new Map();
    registered = false;
    enabled = false;
    onMessage = (message, sender) => {
      if (!this.enabled) return false;
      if (!isRecord(message) || message.Type !== "Hidden" || message.Content !== MOD_KEY || !Array.isArray(message.Dictionary)) return false;
      const packet = message.Dictionary.find((entry) => isRecord(entry) && entry.Tag === PACKET_TAG);
      if (!isRecord(packet)) return false;
      if (typeof packet.Name !== "string" || packet.Name.length < 1 || packet.Name.length > 64 || !isRecord(packet.Data)) return true;
      const senderNumber = sender?.MemberNumber;
      if (!validMember(senderNumber) || sender?.IsPlayer?.()) return true;
      for (const handler of [...this.handlers.get(packet.Name) ?? []]) {
        try {
          const result = handler(packet.Data, sender);
          if (result instanceof Promise) void result.catch((error) => console.error(`[Lucy Lock] Packet ${packet.Name} failed.`, error));
        } catch (error) {
          console.error(`[Lucy Lock] Packet ${packet.Name} failed.`, error);
        }
      }
      return true;
    };
    start() {
      if (!this.registered) {
        if (typeof globalThis.ChatRoomRegisterMessageHandler !== "function") {
          throw new Error("Bondage Club hidden-message handler is unavailable.");
        }
        globalThis.ChatRoomRegisterMessageHandler({
          Description: "Lucy Lock private room packets",
          Priority: HANDLER_PRIORITY,
          Callback: this.onMessage
        });
        this.registered = true;
      }
      this.enabled = true;
    }
    stop() {
      this.enabled = false;
    }
    on(name, handler) {
      const list = this.handlers.get(name) ?? /* @__PURE__ */ new Set();
      list.add(handler);
      this.handlers.set(name, list);
      return () => {
        list.delete(handler);
        if (list.size === 0) this.handlers.delete(name);
      };
    }
    send(name, data, target) {
      if (!this.enabled || typeof globalThis.ServerSend !== "function" || typeof globalThis.ServerPlayerIsInChatRoom !== "function" || !globalThis.ServerPlayerIsInChatRoom()) return false;
      if (target !== void 0 && !validMember(target)) return false;
      const message = {
        Type: "Hidden",
        Content: MOD_KEY,
        Dictionary: [{ Tag: PACKET_TAG, Name: name, Data: data }]
      };
      if (target !== void 0) message.Target = target;
      globalThis.ServerSend("ChatRoomChat", message);
      return true;
    }
  };

  // src/platform/LockNetwork.ts
  function validMember2(value) {
    return Number.isSafeInteger(value) && Number(value) > 0;
  }
  function isRecord2(value) {
    return typeof value === "object" && value !== null && !Array.isArray(value);
  }
  function toPublic(record) {
    return {
      id: record.id,
      wearerMemberNumber: record.wearerMemberNumber,
      ownerMemberNumber: record.ownerMemberNumber,
      itemGroup: record.itemGroup,
      itemName: record.itemName,
      soleKeyholder: record.soleKeyholder,
      managers: [...record.managers],
      status: record.status === "quarantined" ? "quarantined" : "active",
      revision: record.revision,
      pendingHandoff: record.pendingHandoff ? { ...record.pendingHandoff } : null
    };
  }
  function parsePublic(value, sender) {
    if (!isRecord2(value) || typeof value.id !== "string" || value.id.length === 0 || value.id.length > 100 || value.wearerMemberNumber !== sender || !validMember2(value.soleKeyholder) || value.soleKeyholder === sender || value.ownerMemberNumber !== null && !validMember2(value.ownerMemberNumber) || value.ownerMemberNumber === value.soleKeyholder || typeof value.itemGroup !== "string" || !/^Item[A-Za-z0-9]{1,40}$/.test(value.itemGroup) || typeof value.itemName !== "string" || value.itemName.length === 0 || value.itemName.length > 120 || value.status !== "active" && value.status !== "quarantined" || !Number.isSafeInteger(value.revision) || Number(value.revision) < 1 || !Array.isArray(value.managers)) return null;
    const managers = [...new Set(value.managers.filter(validMember2))].filter((member2) => member2 !== sender && member2 !== value.ownerMemberNumber).slice(0, 100);
    let pending = null;
    if (isRecord2(value.pendingHandoff) && typeof value.pendingHandoff.id === "string" && value.pendingHandoff.fromMemberNumber === value.soleKeyholder && validMember2(value.pendingHandoff.toMemberNumber) && value.pendingHandoff.toMemberNumber !== sender && value.pendingHandoff.toMemberNumber !== value.ownerMemberNumber && Number.isFinite(value.pendingHandoff.createdAt) && Number.isFinite(value.pendingHandoff.expiresAt) && Number(value.pendingHandoff.expiresAt) > Number(value.pendingHandoff.createdAt)) {
      pending = {
        id: value.pendingHandoff.id.slice(0, 100),
        fromMemberNumber: value.soleKeyholder,
        toMemberNumber: Number(value.pendingHandoff.toMemberNumber),
        createdAt: Number(value.pendingHandoff.createdAt),
        expiresAt: Number(value.pendingHandoff.expiresAt)
      };
    }
    return {
      id: value.id,
      wearerMemberNumber: sender,
      ownerMemberNumber: value.ownerMemberNumber === null ? null : Number(value.ownerMemberNumber),
      itemGroup: value.itemGroup,
      itemName: value.itemName,
      soleKeyholder: Number(value.soleKeyholder),
      managers,
      status: value.status,
      revision: Number(value.revision),
      pendingHandoff: pending
    };
  }
  var LockNetwork = class {
    constructor(messaging, getLocalLocks, getCurrentMember) {
      this.messaging = messaging;
      this.getLocalLocks = getLocalLocks;
      this.getCurrentMember = getCurrentMember;
    }
    messaging;
    getLocalLocks;
    getCurrentMember;
    remote = /* @__PURE__ */ new Map();
    lastSeen = /* @__PURE__ */ new Map();
    revisionFloor = /* @__PURE__ */ new Map();
    retiredIds = /* @__PURE__ */ new Map();
    listeners = /* @__PURE__ */ new Set();
    unsubscribePackets = null;
    pruneTimer = null;
    started = false;
    start() {
      if (this.started) return;
      this.messaging.start();
      this.unsubscribePackets = this.messaging.on("locks:sync", (data, sender) => this.receiveSync(data, sender));
      this.pruneTimer = setInterval(() => this.pruneStale(), 15e3);
      this.started = true;
    }
    stop() {
      if (this.pruneTimer) clearInterval(this.pruneTimer);
      this.pruneTimer = null;
      this.unsubscribePackets?.();
      this.unsubscribePackets = null;
      this.remote.clear();
      this.lastSeen.clear();
      this.revisionFloor.clear();
      this.retiredIds.clear();
      this.started = false;
      this.messaging.stop();
      this.notify();
    }
    subscribe(listener) {
      this.listeners.add(listener);
      return () => this.listeners.delete(listener);
    }
    getRemoteLocks() {
      this.pruneStale();
      return [...this.remote.values()].flatMap((records) => [...records.values()]);
    }
    getRemoteLock(wearer, group) {
      this.pruneStale();
      return this.remote.get(wearer)?.get(group) ?? null;
    }
    publishLocal() {
      const member2 = this.getCurrentMember();
      if (!member2) return false;
      const records = this.getLocalLocks().filter((record) => record.status === "active" || record.status === "quarantined").slice(0, 64).map(toPublic);
      return this.messaging.send("locks:sync", { wearerMemberNumber: member2, locks: records });
    }
    requestHandoff(record, targetMemberNumber) {
      const me = this.getCurrentMember();
      if (!me || me !== record.soleKeyholder || me === record.ownerMemberNumber || !validMember2(targetMemberNumber) || targetMemberNumber === record.wearerMemberNumber || targetMemberNumber === record.ownerMemberNumber) return false;
      return this.messaging.send("handoff:offer", { lockId: record.id, targetMemberNumber }, record.wearerMemberNumber);
    }
    acceptHandoff(record) {
      const me = this.getCurrentMember();
      const pending = record.pendingHandoff;
      if (!me || !pending || me !== pending.toMemberNumber || me === record.wearerMemberNumber || me === record.ownerMemberNumber) return false;
      if (Date.now() > pending.expiresAt) return false;
      return this.messaging.send("handoff:accept", { lockId: record.id, handoffId: pending.id }, record.wearerMemberNumber);
    }
    cancelHandoff(record) {
      const me = this.getCurrentMember();
      const pending = record.pendingHandoff;
      if (!me || !pending || me !== pending.fromMemberNumber || me !== record.soleKeyholder) return false;
      return this.messaging.send("handoff:cancel", { lockId: record.id, handoffId: pending.id }, record.wearerMemberNumber);
    }
    updateManager(record, manager, enabled) {
      const me = this.getCurrentMember();
      if (!me || !validMember2(manager) || me === record.ownerMemberNumber || me !== record.soleKeyholder && !record.managers.includes(me)) return false;
      return this.messaging.send("manager:update", { lockId: record.id, managerMemberNumber: manager, enabled }, record.wearerMemberNumber);
    }
    receiveSync(data, sender) {
      const senderNumber = sender?.MemberNumber;
      if (!validMember2(senderNumber) || sender?.IsPlayer?.() || senderNumber === this.getCurrentMember() || data.wearerMemberNumber !== senderNumber || !Array.isArray(data.locks)) return;
      if (data.locks.length > 64) return;
      const parsedRecords = data.locks.map((raw) => parsePublic(raw, senderNumber));
      if (parsedRecords.some((record) => record === null)) return;
      const parsed = parsedRecords;
      if (new Set(parsed.map((record) => record.itemGroup)).size !== parsed.length) return;
      const previous = this.remote.get(senderNumber) ?? /* @__PURE__ */ new Map();
      const floors = this.revisionFloor.get(senderNumber) ?? /* @__PURE__ */ new Map();
      const retiredByGroup = this.retiredIds.get(senderNumber) ?? /* @__PURE__ */ new Map();
      const next = /* @__PURE__ */ new Map();
      for (const record of parsed) {
        const floor = floors.get(record.itemGroup);
        const retired = retiredByGroup.get(record.itemGroup) ?? /* @__PURE__ */ new Set();
        if (retired.has(record.id)) continue;
        if (floor && record.id === floor.id && record.revision <= floor.revision) {
          const lastAccepted = previous.get(record.itemGroup);
          if (lastAccepted?.id === record.id) next.set(record.itemGroup, lastAccepted);
          continue;
        }
        if (floor && record.id !== floor.id) {
          retired.add(floor.id);
          retiredByGroup.set(record.itemGroup, retired);
        }
        floors.set(record.itemGroup, { id: record.id, revision: record.revision });
        next.set(record.itemGroup, record);
      }
      for (const [group, old] of previous) {
        if (next.has(group)) continue;
        const retired = retiredByGroup.get(group) ?? /* @__PURE__ */ new Set();
        retired.add(old.id);
        retiredByGroup.set(group, retired);
      }
      this.revisionFloor.set(senderNumber, floors);
      this.retiredIds.set(senderNumber, retiredByGroup);
      if (next.size === 0) this.remote.delete(senderNumber);
      else this.remote.set(senderNumber, next);
      this.lastSeen.set(senderNumber, Date.now());
      this.notify();
    }
    pruneStale(now = Date.now()) {
      let changed = false;
      for (const [member2, lastSeen] of this.lastSeen) {
        if (now - lastSeen <= 45e3) continue;
        this.lastSeen.delete(member2);
        this.remote.delete(member2);
        this.revisionFloor.delete(member2);
        this.retiredIds.delete(member2);
        changed = true;
      }
      if (changed) this.notify();
    }
    notify() {
      for (const listener of [...this.listeners]) listener();
    }
  };

  // assets/lucy-lock.svg
  var lucy_lock_default = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" role="img" aria-labelledby="title">%0A  <title id="title">Lucy Lock</title>%0A  <defs>%0A    <linearGradient id="frame" x1="0" y1="0" x2="1" y2="1">%0A      <stop offset="0" stop-color="%234a2748"/>%0A      <stop offset="1" stop-color="%231b1225"/>%0A    </linearGradient>%0A    <linearGradient id="shackle" x1="0" y1="0" x2="0" y2="1">%0A      <stop offset="0" stop-color="%23fff0f8"/>%0A      <stop offset=".48" stop-color="%23f6a8ce"/>%0A      <stop offset="1" stop-color="%23b84e88"/>%0A    </linearGradient>%0A    <linearGradient id="body" x1="0" y1="0" x2="1" y2="1">%0A      <stop offset="0" stop-color="%23ffb9dc"/>%0A      <stop offset=".42" stop-color="%23e66ca9"/>%0A      <stop offset="1" stop-color="%23a93676"/>%0A    </linearGradient>%0A    <linearGradient id="shine" x1="0" y1="0" x2="0" y2="1">%0A      <stop offset="0" stop-color="%23fff" stop-opacity=".42"/>%0A      <stop offset="1" stop-color="%23fff" stop-opacity="0"/>%0A    </linearGradient>%0A    <filter id="shadow" x="-30%" y="-30%" width="160%" height="170%">%0A      <feDropShadow dx="0" dy="5" stdDeviation="5" flood-color="%2308050d" flood-opacity=".5"/>%0A    </filter>%0A  </defs>%0A  <rect x="4" y="4" width="120" height="120" rx="29" fill="url(%23frame)" stroke="%23885078" stroke-width="2"/>%0A  <rect x="8" y="8" width="112" height="112" rx="25" fill="none" stroke="%23f4a1ca" stroke-opacity=".16"/>%0A  <g filter="url(%23shadow)">%0A    <path d="M37 57V41a27 27 0 0 1 54 0v16" fill="none" stroke="%23582344" stroke-width="15" stroke-linecap="round"/>%0A    <path d="M37 56V41a27 27 0 0 1 54 0v15" fill="none" stroke="url(%23shackle)" stroke-width="10" stroke-linecap="round"/>%0A    <path d="M42 54V41a22 22 0 0 1 44 0" fill="none" stroke="%23fff6fb" stroke-opacity=".55" stroke-width="2.4" stroke-linecap="round"/>%0A    <rect x="21" y="51" width="86" height="66" rx="17" fill="%236e2851"/>%0A    <rect x="21" y="48" width="86" height="66" rx="17" fill="url(%23body)" stroke="%237d2c5d" stroke-width="2"/>%0A    <path d="M25 64c0-7 6-12 13-12h52c7 0 13 5 13 12v8H25Z" fill="url(%23shine)"/>%0A    <path d="M64 68c-10-14-26 1-15 13l15 15 15-15c11-12-5-27-15-13Z" fill="%2370254f" stroke="%238a2c60" stroke-width="1"/>%0A    <path d="M64 75c-6-8-15 1-9 7l9 9 9-9c6-6-3-15-9-7Z" fill="%23fff0f8"/>%0A    <circle cx="64" cy="87" r="3" fill="%23d84e91"/>%0A  </g>%0A  <path d="M18 29a4 4 0 0 1 4-4" fill="none" stroke="%23ffd8eb" stroke-opacity=".48" stroke-width="2" stroke-linecap="round"/>%0A</svg>%0A';

  // src/platform/ModHooks.ts
  var import_bondage_club_mod_sdk = __toESM(require_bcmodsdk(), 1);
  function resolveSdk(imported) {
    const candidate = imported;
    if (typeof candidate?.registerMod === "function") return candidate;
    if (typeof candidate?.default?.registerMod === "function") return candidate.default;
    throw new Error("bondage-club-mod-sdk could not be loaded");
  }
  var bcModSdk = resolveSdk(import_bondage_club_mod_sdk.default);
  var HookPriority = Object.freeze({
    OBSERVE: 0,
    ADD_BEHAVIOR: 1,
    MODIFY_BEHAVIOR: 5,
    OVERRIDE_BEHAVIOR: 10,
    TOP: 100
  });
  var modApi = null;
  function registerLucyMod() {
    if (modApi) return;
    modApi = bcModSdk.registerMod({
      name: "Lucy Lock",
      fullName: "Lucy Lock",
      version: APP_VERSION,
      repository: "https://github.com/AliciaxxBC/lucylock"
    });
    if (!bcModSdk.getModsInfo().some((mod) => mod.name === "Lucy Lock" && mod.version === APP_VERSION)) {
      modApi.unload();
      modApi = null;
      throw new Error("Bondage Club Mod SDK did not retain Lucy Lock in getModsInfo().");
    }
  }
  function hookGameFunction(name, priority, callback) {
    if (!modApi) throw new Error("Lucy Lock must register with the Bondage Club Mod SDK before installing hooks.");
    return modApi.hookFunction(name, priority, callback);
  }
  function hookGameFunctionIfAvailable(name, priority, callback) {
    const current = name.split(".").reduce((value, key) => value?.[key], globalThis);
    if (typeof current !== "function") return false;
    try {
      hookGameFunction(name, priority, callback);
      return true;
    } catch (error) {
      console.warn(`[Lucy Lock] Optional Bondage Club hook ${name} is unavailable.`, error);
      return false;
    }
  }
  function unloadLucyMod() {
    const current = modApi;
    modApi = null;
    try {
      current?.unload();
    } catch (error) {
      console.warn("[Lucy Lock] Mod SDK unload reported an error.", error);
    }
  }

  // src/platform/LucyAsset.ts
  var LUCY_PADLOCK_IMAGE = lucy_lock_default;
  function applyLucyPadlockDescription() {
    const game = globalThis;
    const asset = game.AssetGet?.("Female3DCG", "ItemMisc", LUCY_PADLOCK_ASSET);
    try {
      if (asset) asset.Description = APP_NAME;
    } catch (error) {
      console.warn("[Lucy Lock] Could not set the custom padlock display name.", error);
    }
  }
  async function registerLucyPadlockAsset(timeoutMs = 6e4) {
    const game = globalThis;
    const started = Date.now();
    let group = null;
    let groupDefinition = null;
    while (Date.now() - started < timeoutMs) {
      group = game.AssetGroupGet?.("Female3DCG", "ItemMisc") ?? null;
      groupDefinition = game.AssetFemale3DCG?.find?.((entry) => entry.Group === "ItemMisc") ?? null;
      if (group && groupDefinition && typeof game.AssetAdd === "function" && typeof game.AssetFemale3DCGExtended === "object" && game.AssetFemale3DCGExtended !== null && typeof game.AssetGet === "function") break;
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
    if (!group || !groupDefinition || typeof game.AssetAdd !== "function" || typeof game.AssetFemale3DCGExtended !== "object" || game.AssetFemale3DCGExtended === null || typeof game.AssetGet !== "function") {
      throw new Error("The Bondage Club ItemMisc asset system did not become ready; Lucy Lock was not registered.");
    }
    let asset = game.AssetGet("Female3DCG", "ItemMisc", LUCY_PADLOCK_ASSET);
    if (!asset) {
      game.AssetAdd(group, {
        Name: LUCY_PADLOCK_ASSET,
        Effect: [],
        Extended: true,
        IsLock: true,
        Time: 10,
        Value: 70,
        Wear: false,
        RemoveTime: 1e3,
        DynamicDescription: () => APP_NAME
      }, game.AssetFemale3DCGExtended, groupDefinition);
      asset = game.AssetGet("Female3DCG", "ItemMisc", LUCY_PADLOCK_ASSET);
    }
    if (!asset) {
      throw new Error("Bondage Club did not register the LucyLock ItemMisc asset after AssetAdd.");
    }
    applyLucyPadlockDescription();
    hookGameFunctionIfAvailable("AssetBuildDescription", HookPriority.OBSERVE, (args, next) => {
      const result = next(args);
      applyLucyPadlockDescription();
      return result;
    });
    installAssetDisplayHooks();
    if (!game.Player || typeof game.InventoryAdd !== "function") {
      throw new Error("Bondage Club's ItemMisc inventory API is unavailable; Lucy Lock cannot appear in the padlock picker.");
    }
    game.InventoryAdd(game.Player, LUCY_PADLOCK_ASSET, "ItemMisc");
    console.info("[Lucy Lock] LucyLock registered and added to the ItemMisc padlock inventory.");
  }
  function installAssetDisplayHooks() {
    hookGameFunctionIfAvailable("ElementButton.CreateForAsset", HookPriority.OBSERVE, (args, next) => {
      const asset = args[1] && "Asset" in args[1] ? args[1].Asset : args[1];
      if (asset?.Name === LUCY_PADLOCK_ASSET) {
        args[4] ??= {};
        args[4].image = LUCY_PADLOCK_IMAGE;
      }
      return next(args);
    });
    hookGameFunctionIfAvailable("DrawImageResize", HookPriority.ADD_BEHAVIOR, (args, next) => {
      if (args[0] === `Assets/Female3DCG/ItemMisc/Preview/${LUCY_PADLOCK_ASSET}.png`) args[0] = LUCY_PADLOCK_IMAGE;
      return next(args);
    });
    hookGameFunctionIfAvailable("DrawPreviewIcons", HookPriority.ADD_BEHAVIOR, (args, next) => {
      if (Array.isArray(args[0])) args[0] = args[0].map((icon) => typeof icon === "string" ? icon : icon?.name).filter(Boolean);
      return next(args);
    });
    hookGameFunctionIfAvailable("ElementButton._ParseIcons", HookPriority.ADD_BEHAVIOR, (args, next) => {
      const result = next(args);
      if (!result) return result;
      for (const img of result.iconGrid?.querySelectorAll(`img[data-name="${LUCY_PADLOCK_ASSET}"]`) ?? []) {
        if (img instanceof HTMLImageElement && img.src !== LUCY_PADLOCK_IMAGE) img.src = LUCY_PADLOCK_IMAGE;
      }
      const tooltipEntry = result.tooltip?.[1]?.querySelector(`[id$="-icon-li-${LUCY_PADLOCK_ASSET}"]`);
      if (tooltipEntry instanceof HTMLElement) {
        tooltipEntry.style.backgroundImage = `url("${LUCY_PADLOCK_IMAGE}")`;
        tooltipEntry.textContent = APP_NAME;
      }
      return result;
    });
  }

  // src/platform/LockIntegration.ts
  var WATCHDOG_INTERVAL_MS2 = 2e3;
  var WATCHDOG_GRACE_MS = 1800;
  var WATCHDOG_WINDOW_MS2 = 6e4;
  var WATCHDOG_MAX_REPAIRS2 = 3;
  var WATCHDOG_COOLDOWN_MS2 = 3e4;
  var SELF_SYNC_SUPPRESSION_MS = 2500;
  var LOCK_REQUEST_TTL_MS = 9e4;
  var LOCK_REQUEST_LIMIT = 12;
  function isRecord3(value) {
    return typeof value === "object" && value !== null && !Array.isArray(value);
  }
  function validMember3(value) {
    return Number.isSafeInteger(value) && Number(value) > 0;
  }
  var LockIntegration = class {
    constructor(feature, adapter, messaging = new HiddenMessaging()) {
      this.feature = feature;
      this.adapter = adapter;
      this.messaging = messaging;
      this.network = new LockNetwork(messaging, () => this.feature.listLocks(), () => this.adapter.playerMemberNumber());
    }
    feature;
    adapter;
    network;
    messaging;
    pendingApply = null;
    pendingLockRequests = /* @__PURE__ */ new Map();
    outgoingLockRequests = /* @__PURE__ */ new Map();
    internalDepth = 0;
    serverSyncDepth = 0;
    safewordDepth = 0;
    selfSyncSuppressionUntil = 0;
    watchdog = null;
    heartbeat = null;
    tamperedSince = /* @__PURE__ */ new Map();
    repairWindows = /* @__PURE__ */ new Map();
    lastTamperNotice = /* @__PURE__ */ new Map();
    statusListeners = /* @__PURE__ */ new Set();
    localLockSelectionListeners = /* @__PURE__ */ new Set();
    packetUnsubscribers = [];
    lastStatus = "";
    started = false;
    isReady() {
      return this.started;
    }
    subscribeStatus(listener) {
      this.statusListeners.add(listener);
      return () => this.statusListeners.delete(listener);
    }
    getLastStatus() {
      return this.lastStatus;
    }
    /** Open the wearer-side keyholder form when Lucy is chosen in BC's item lock menu. */
    subscribeLocalLockSelection(listener) {
      this.localLockSelectionListeners.add(listener);
      return () => this.localLockSelectionListeners.delete(listener);
    }
    async start() {
      if (this.started) return () => this.stop();
      await this.adapter.waitForPlayer();
      registerLucyMod();
      try {
        await registerLucyPadlockAsset();
        console.info("[Lucy Lock] Native ItemMisc padlock asset registered.");
        const game = globalThis;
        for (const [name, value] of [
          ["InventoryLock", game.InventoryLock],
          ["InventoryUnlock", game.InventoryUnlock],
          ["InventoryGet", game.InventoryGet],
          ["InventoryAdd", game.InventoryAdd],
          ["AssetAdd", game.AssetAdd],
          ["AssetGroupGet", game.AssetGroupGet],
          ["ItemPropertiesCompress", game.ItemPropertiesCompress],
          ["ItemPropertiesDecompress", game.ItemPropertiesDecompress],
          ["ValidationSanitizeLock", game.ValidationSanitizeLock],
          ["ValidationSanitizeProperties", game.ValidationSanitizeProperties],
          ["InventoryIsPermissionBlocked", game.InventoryIsPermissionBlocked],
          ["ServerBundledItemToAppearanceItem", game.ServerBundledItemToAppearanceItem],
          ["ChatRoomRegisterMessageHandler", game.ChatRoomRegisterMessageHandler],
          ["ChatRoomSync", game.ChatRoomSync],
          ["ServerSend", game.ServerSend],
          ["CommandExecute", game.CommandExecute],
          ["ChatRoomSafewordRevert", game.ChatRoomSafewordRevert],
          ["ChatRoomSafewordRelease", game.ChatRoomSafewordRelease]
        ]) {
          if (typeof value !== "function") throw new Error(`Bondage Club API ${name} is unavailable.`);
        }
        if (typeof game.InventoryRemoveItems !== "function" && typeof game.InventoryRemove !== "function") {
          throw new Error("Bondage Club item-removal APIs are unavailable; Lucy Lock cannot install its removal guard.");
        }
        this.installHooks();
        this.network.start();
        this.installNetworkHandlers();
        await this.recoverOrphanedLucyLocks();
        await this.recoverInterruptedDrafts();
        this.started = true;
        await this.reconcileLocal(null, true);
        this.network.publishLocal();
        this.watchdog = setInterval(() => {
          void this.watchInventory();
        }, WATCHDOG_INTERVAL_MS2);
        this.heartbeat = setInterval(() => this.network.publishLocal(), 15e3);
        hookGameFunction("ChatRoomSync", HookPriority.OBSERVE, (args, next) => {
          const result = this.runServerSync(() => next(args));
          return Promise.resolve(result).then(async (value) => {
            await this.recoverOrphanedLucyLocks();
            await this.reconcileLocal(null, true);
            this.network.publishLocal();
            return value;
          });
        });
        return () => this.stop();
      } catch (error) {
        const detail = error instanceof Error ? error.message : String(error);
        this.setStatus(`Startup failed: ${detail}`);
        this.stop();
        try {
          registerLucyMod();
        } catch (registrationError) {
          console.error("[Lucy Lock] Could not retain the Installed Mods entry after integration startup failed.", registrationError);
        }
        throw error;
      }
    }
    stop() {
      if (this.watchdog) clearInterval(this.watchdog);
      if (this.heartbeat) clearInterval(this.heartbeat);
      this.watchdog = null;
      this.heartbeat = null;
      for (const unsubscribe of this.packetUnsubscribers.splice(0)) unsubscribe();
      this.network.stop();
      this.pendingLockRequests.clear();
      this.outgoingLockRequests.clear();
      unloadLucyMod();
      this.started = false;
    }
    listPendingLockRequests() {
      const now = Date.now();
      for (const [id, request] of this.pendingLockRequests) {
        if (request.expiresAt <= now) this.pendingLockRequests.delete(id);
      }
      return [...this.pendingLockRequests.values()].sort((a, b) => a.receivedAt - b.receivedAt);
    }
    async acceptLockRequest(requestId) {
      const request = this.pendingLockRequests.get(requestId);
      if (!request) throw new Error("That lock request has expired or is no longer available.");
      if (request.expiresAt <= Date.now()) {
        this.pendingLockRequests.delete(requestId);
        throw new Error("That lock request has expired.");
      }
      this.pendingLockRequests.delete(requestId);
      try {
        const record = await this.createLock(request.itemGroup, request.requesterMemberNumber, request.requesterMemberNumber);
        this.messaging.send("lock:result", {
          requestId,
          forMember: request.requesterMemberNumber,
          ok: true,
          message: `Lucy Lock was approved. You are the sole keyholder for ${request.itemName}.`
        }, request.requesterMemberNumber);
        this.setStatus(`Approved ${request.requesterName}'s request. They are now the sole keyholder.`);
        return record;
      } catch (error) {
        this.messaging.send("lock:result", {
          requestId,
          forMember: request.requesterMemberNumber,
          ok: false,
          message: error instanceof Error ? error.message : String(error)
        }, request.requesterMemberNumber);
        throw error;
      }
    }
    rejectLockRequest(requestId) {
      const request = this.pendingLockRequests.get(requestId);
      if (!request) return false;
      this.pendingLockRequests.delete(requestId);
      this.messaging.send("lock:result", {
        requestId,
        forMember: request.requesterMemberNumber,
        ok: false,
        message: "The wearer declined your Lucy Lock request."
      }, request.requesterMemberNumber);
      this.setStatus(`Declined ${request.requesterName}'s Lucy Lock request.`);
      return true;
    }
    async createLock(group, keyholder, appliedBy) {
      if (!this.started) throw new Error("Lucy Lock's Bondage Club integration is not ready yet.");
      if (this.pendingApply) throw new Error("Another Lucy Lock application is already in progress.");
      const wearer = this.adapter.playerMemberNumber();
      const owner = this.adapter.ownerMemberNumber();
      const applier = appliedBy ?? wearer;
      if (!wearer) throw new Error("Bondage Club did not provide the current member number.");
      if (!isValidMemberNumber(keyholder) || keyholder === wearer) throw new Error("Choose another valid member number as the sole keyholder.");
      if (!isValidMemberNumber(applier) || applier === owner) throw new Error("The Bondage Club owner cannot apply Lucy Lock or receive its single key.");
      if (owner !== null && keyholder === owner) throw new Error("The Bondage Club owner cannot be assigned the Lucy Lock key.");
      if (applier !== wearer) {
        const requester = this.findRoomCharacter(applier);
        if (!requester || requester?.CanInteract?.() !== true || this.isOwnerOfTarget(applier, globalThis.Player)) {
          throw new Error("The original requester is no longer eligible to receive this Lucy Lock key.");
        }
      }
      if (this.feature.listLocks().some((record) => record.itemGroup === group && record.status !== "released")) {
        throw new Error("A Lucy Lock record already exists for that body slot.");
      }
      const snapshot = this.adapter.snapshotItem(group);
      const input = {
        wearerMemberNumber: wearer,
        ownerMemberNumber: owner,
        itemGroup: group,
        itemName: snapshot.name,
        appliedBy: applier,
        soleKeyholder: keyholder,
        itemSnapshot: snapshot
      };
      const draft = await this.feature.createDraft(input);
      this.pendingApply = { group, keyholder, appliedBy: applier };
      try {
        this.adapter.applyLucyLock(group, keyholder, applier);
        this.selfSyncSuppressionUntil = Date.now() + SELF_SYNC_SUPPRESSION_MS;
        const lockedSnapshot = this.adapter.snapshotLockedItem(group);
        await this.feature.updateDraftSnapshot(draft.id, wearer, lockedSnapshot);
        const applied = this.feature.getLock(draft.id);
        const integrity = applied ? this.adapter.inspectLock(applied) : { available: false, intact: false };
        if (!applied || !integrity.available || !integrity.intact) throw new Error("Lucy Lock could not verify the newly applied padlock.");
        const active = await this.feature.activate(draft.id, wearer);
        this.network.publishLocal();
        return active;
      } catch (error) {
        let rollbackSucceeded = false;
        try {
          rollbackSucceeded = this.runInternal(() => {
            const beforeRead = this.adapter.readSlot(group);
            if (!beforeRead.ok) return false;
            const item = beforeRead.item;
            if (item?.Property?.LockedBy === BC_BASE_LOCK && item.Property?.LucyLock === true) {
              globalThis.InventoryUnlock(globalThis.Player, group);
            }
            const afterRead = this.adapter.readSlot(group);
            if (!afterRead.ok) return false;
            const after = afterRead.item;
            if (after?.Property?.LockedBy || after?.Property?.LucyLock) return false;
            if (after) unmarkLucyItem(after);
            return true;
          });
        } catch {
          rollbackSucceeded = false;
        }
        if (rollbackSucceeded) {
          await this.feature.discardDraft(draft.id, wearer);
        } else {
          let recovered = false;
          let recoveryError = null;
          try {
            const lockedSnapshot = this.adapter.snapshotLockedItem(group);
            await this.feature.updateDraftSnapshot(draft.id, wearer, lockedSnapshot);
            await this.feature.activate(draft.id, wearer);
            this.network.publishLocal();
            recovered = true;
          } catch (failure) {
            recoveryError = failure;
          }
          if (recovered) {
            const message = `${error instanceof Error ? error.message : String(error)} The lock remains applied and has been retained in Lucy's registry because Bondage Club refused rollback.`;
            this.setStatus(message);
            throw new Error(message);
          }
          this.setStatus("Critical: Lucy Lock could not roll back or register an interrupted application. The draft was preserved for recovery; do not remove the item manually.");
          throw new Error(`${error instanceof Error ? error.message : String(error)} Rollback and draft recovery both failed: ${recoveryError instanceof Error ? recoveryError.message : String(recoveryError)}`);
        }
        throw error;
      } finally {
        this.pendingApply = null;
      }
    }
    /**
     * Rebuild a missing registry entry from the BC-synchronised item marker.
     * This specifically covers ExtensionSettings/localStorage deletion followed
     * by a reload: the item remains marked Lucy-owned even if both registries
     * have been cleared. It cannot help if the marker or userscript is removed.
     */
    async recoverOrphanedLucyLocks() {
      const wearer = this.adapter.playerMemberNumber();
      if (!wearer) throw new Error("Cannot recover Lucy Lock markers without a valid player identity.");
      const knownGroups = new Set(this.feature.listLocks().map((record) => record.itemGroup));
      for (const slot of this.adapter.listEquippedSlots()) {
        if (knownGroups.has(slot.group)) continue;
        const read = this.adapter.readSlot(slot.group);
        if (!read.ok) continue;
        const item = read.item;
        if (!item || item.Property?.LucyLock !== true || item.Property?.LockedBy !== BC_BASE_LOCK) continue;
        const keyholder = item.Property?.LockMemberNumber;
        if (!validMember3(keyholder) || keyholder === wearer) {
          this.setStatus(`A Lucy Lock marker on ${slot.group} has an invalid keyholder. The item was left untouched for manual recovery.`);
          continue;
        }
        const owner = this.adapter.ownerMemberNumber();
        if (owner !== null && keyholder === owner) {
          this.setStatus(`A Lucy Lock marker on ${slot.group} names the current Bondage Club owner as keyholder. Lucy did not recreate an owner key.`);
          continue;
        }
        const markerApplier = item.Property?.LucyAppliedBy;
        const appliedBy = validMember3(markerApplier) ? markerApplier : keyholder;
        let snapshot;
        try {
          snapshot = this.adapter.snapshotLockedItem(slot.group);
        } catch (error) {
          this.setStatus(`A Lucy Lock marker on ${slot.group} was found, but its item snapshot could not be rebuilt: ${error instanceof Error ? error.message : String(error)}`);
          continue;
        }
        try {
          const draft = await this.feature.createDraft({
            wearerMemberNumber: wearer,
            ownerMemberNumber: owner,
            itemGroup: slot.group,
            itemName: snapshot.name,
            appliedBy,
            soleKeyholder: keyholder,
            itemSnapshot: snapshot
          });
          const recovered = await this.feature.activate(draft.id, wearer);
          this.setStatus(`Recovered Lucy Lock on ${slot.group} from the Bondage Club item marker. Sole keyholder: #${recovered.soleKeyholder}.`);
        } catch (error) {
          this.setStatus(`Lucy Lock marker recovery for ${slot.group} failed; the native lock was left in place: ${error instanceof Error ? error.message : String(error)}`);
        }
      }
    }
    async recoverInterruptedDrafts() {
      const wearer = this.adapter.playerMemberNumber();
      if (!wearer) throw new Error("Cannot recover Lucy Lock drafts without a valid player identity.");
      for (const draft of this.feature.listLocks()) {
        if (draft.status !== "draft") continue;
        const read = this.adapter.readSlot(draft.itemGroup);
        if (!read.ok) {
          this.setStatus(`A Lucy Lock draft on ${draft.itemGroup} could not be inspected yet; it was preserved for a later recovery attempt.`);
          continue;
        }
        const item = read.item;
        const looksApplied = !!item && item.Asset?.Name === draft.itemName && item.Property?.LockedBy === BC_BASE_LOCK && item.Property?.LucyLock === true && item.Property?.LockMemberNumber === draft.soleKeyholder;
        if (!looksApplied) {
          await this.feature.discardDraft(draft.id, wearer);
          continue;
        }
        try {
          const snapshot = this.adapter.snapshotLockedItem(draft.itemGroup);
          await this.feature.updateDraftSnapshot(draft.id, wearer, snapshot);
          await this.feature.activate(draft.id, wearer);
          this.setStatus(`Recovered an interrupted Lucy Lock application on ${draft.itemGroup}.`);
        } catch (error) {
          console.error("[Lucy Lock] Could not recover an interrupted application.", error);
          this.setStatus(`A Lucy Lock draft on ${draft.itemGroup} still needs recovery; its record was preserved.`);
        }
      }
    }
    requestUnlock(record) {
      const me = this.adapter.playerMemberNumber();
      if (!me || me !== record.soleKeyholder || me === record.ownerMemberNumber || me === record.wearerMemberNumber) return false;
      const wearer = (globalThis.ChatRoomCharacter ?? []).find((character) => character?.MemberNumber === record.wearerMemberNumber);
      if (wearer && this.isOwnerOfTarget(me, wearer)) return false;
      const sent = this.messaging.send("unlock:request", { lockId: record.id }, record.wearerMemberNumber);
      if (sent) this.setStatus(`Unlock request sent to ${record.wearerMemberNumber}; waiting for the wearer's client to confirm it.`);
      return sent;
    }
    updateRemoteManager(record, manager, enabled) {
      const me = this.adapter.playerMemberNumber();
      const wearer = (globalThis.ChatRoomCharacter ?? []).find((character) => character?.MemberNumber === record.wearerMemberNumber);
      const currentOwner = this.adapter.ownerMemberNumber();
      if (!me || wearer && this.isOwnerOfTarget(me, wearer) || manager === record.ownerMemberNumber || manager === currentOwner || manager === wearer?.Ownership?.MemberNumber) return false;
      const sent = this.network.updateManager(record, manager, enabled);
      if (sent) this.setStatus(`Manager access update sent for ${manager}.`);
      return sent;
    }
    offerHandoff(record, target) {
      const me = this.adapter.playerMemberNumber();
      const wearer = (globalThis.ChatRoomCharacter ?? []).find((character) => character?.MemberNumber === record.wearerMemberNumber);
      if (!me || wearer && this.isOwnerOfTarget(me, wearer)) return false;
      const sent = this.network.requestHandoff(record, target);
      if (sent) this.setStatus(`Handoff invitation sent to ${target}. The current key remains active until acceptance.`);
      return sent;
    }
    findRoomCharacter(memberNumber) {
      const characters = globalThis.ChatRoomCharacter;
      if (!Array.isArray(characters)) return null;
      return characters.find((character) => character?.MemberNumber === memberNumber) ?? null;
    }
    /** A remote application is only a request. The wearer must explicitly approve it. */
    canRequestRemoteLock(target) {
      const me = this.adapter.playerMemberNumber();
      const targetMember = target?.MemberNumber;
      if (!this.started || !me || !this.adapter.isInRoom() || !this.adapter.playerCanInteract() || !target || target?.IsPlayer?.() || !validMember3(targetMember) || targetMember === me) return false;
      const roomTarget = this.findRoomCharacter(targetMember);
      if (!roomTarget || this.isOwnerOfTarget(me, roomTarget)) return false;
      return true;
    }
    canSelectLocalLock(target, groupOverride) {
      if (!target?.IsPlayer?.()) return false;
      const group = typeof groupOverride === "string" ? groupOverride : target.FocusGroup?.Name;
      if (typeof group !== "string" || !/^Item[A-Za-z0-9]{1,40}$/.test(group)) return false;
      if (this.pendingApply?.group === group) return false;
      const item = this.adapter.getSlot(group);
      if (!item?.Asset?.Name || item.Asset.Group?.Name !== group || item.Property?.LockedBy || item.Property?.Effect?.includes?.("Lock")) return false;
      return !this.feature.listLocks().some((record) => record.itemGroup === group && record.status !== "released");
    }
    sendRemoteLockRequest(target, itemOrGroup) {
      if (!this.canRequestRemoteLock(target)) {
        this.setStatus("Lucy Lock can only be requested for another eligible member in the current room.");
        return;
      }
      const group = typeof itemOrGroup === "string" ? itemOrGroup : itemOrGroup?.Asset?.Group?.Name;
      if (typeof group !== "string" || !/^Item[A-Za-z0-9]{1,40}$/.test(group)) {
        this.setStatus("Lucy Lock could not identify the selected item slot.");
        return;
      }
      const item = typeof itemOrGroup === "string" ? globalThis.InventoryGet?.(target, group) : itemOrGroup;
      if (!item?.Asset?.Name || item.Asset.Group?.Name !== group || item.Property?.LockedBy || item.Property?.Effect?.includes?.("Lock")) {
        this.setStatus("Lucy Lock requests are only available for a currently worn, unlocked item.");
        return;
      }
      const requestId = globalThis.crypto?.randomUUID?.();
      const wearer = target.MemberNumber;
      const me = this.adapter.playerMemberNumber();
      if (typeof requestId !== "string" || !me) {
        this.setStatus("A secure request ID or player identity was unavailable; no lock request was sent.");
        return;
      }
      const now = Date.now();
      for (const [id, pending] of this.outgoingLockRequests) {
        if (pending.expiresAt <= now) this.outgoingLockRequests.delete(id);
      }
      if (this.outgoingLockRequests.size >= LOCK_REQUEST_LIMIT) {
        this.setStatus("Too many Lucy Lock requests are pending. Wait for an existing request to finish or expire.");
        return;
      }
      this.outgoingLockRequests.set(requestId, {
        wearerMemberNumber: wearer,
        expiresAt: now + LOCK_REQUEST_TTL_MS
      });
      const sent = this.messaging.send("lock:request", {
        requestId,
        wearerMemberNumber: wearer,
        itemGroup: group,
        itemName: String(item.Asset.Name).slice(0, 120)
      }, wearer);
      if (!sent) this.outgoingLockRequests.delete(requestId);
      this.setStatus(sent ? `Lucy Lock request sent to member #${wearer}. They must approve it before any lock is applied; approval gives you the single key.` : "Lucy Lock could not send the request. Both players must be in the same room with Lucy Lock running.");
    }
    installHooks() {
      this.installSafewordHooks();
      this.installCommandGuard();
      this.installLockHooks();
      this.installAppearanceHooks();
      this.installPacketGuards();
      this.installReleaseGuards();
    }
    installLockHooks() {
      hookGameFunction("InventoryLock", HookPriority.ADD_BEHAVIOR, (args, next) => {
        const [target, itemOrGroup, lock] = args;
        const lockName = typeof lock === "string" ? lock : lock?.Asset?.Name;
        if (lockName !== LUCY_PADLOCK_ASSET) return next(args);
        const group = typeof itemOrGroup === "string" ? itemOrGroup : itemOrGroup?.Asset?.Group?.Name;
        if (!target?.IsPlayer?.()) {
          this.sendRemoteLockRequest(target, itemOrGroup);
          return void 0;
        }
        if (!this.pendingApply || this.pendingApply.group !== group) {
          if (typeof group === "string" && this.canSelectLocalLock(target, group)) {
            for (const listener of [...this.localLockSelectionListeners]) {
              try {
                listener(group);
              } catch (error) {
                console.error("[Lucy Lock] Could not open the keyholder form for the selected item.", error);
              }
            }
            this.setStatus(`Selected ${group} for Lucy Lock. Enter the sole keyholder in the Lucy Lock panel to apply it.`);
          }
          return void 0;
        }
        args[2] = BC_BASE_LOCK;
        args[3] = this.pendingApply.keyholder;
        const result = next(args);
        const item = this.adapter.getSlot(group);
        if (item) {
          item.Property ??= {};
          item.Property.LockMemberNumber = this.pendingApply.keyholder;
          item.Property.LucyAppliedBy = this.pendingApply.appliedBy;
          markLucyItem(item);
        }
        return result;
      });
      hookGameFunction("InventoryIsPermissionBlocked", HookPriority.ADD_BEHAVIOR, (args, next) => {
        const [target, assetName] = args;
        if (assetName === LUCY_PADLOCK_ASSET) {
          if (target?.IsPlayer?.()) {
            return false;
          }
          return !this.canRequestRemoteLock(target);
        }
        return next(args);
      });
      hookGameFunctionIfAvailable("DialogInventoryAdd", HookPriority.ADD_BEHAVIOR, (args, next) => {
        const [target, item] = args;
        if (item?.Asset?.Name === LUCY_PADLOCK_ASSET) {
          const allowed = target?.IsPlayer?.() ? true : this.canRequestRemoteLock(target);
          if (!allowed) return;
        }
        return next(args);
      });
      hookGameFunctionIfAvailable("InventoryTogglePermission", HookPriority.ADD_BEHAVIOR, (args, next) => {
        if (args[0]?.Asset?.Name === LUCY_PADLOCK_ASSET) return void 0;
        return next(args);
      });
      hookGameFunction("DialogCanUnlock", HookPriority.OVERRIDE_BEHAVIOR, (args, next) => {
        const [target, item] = args;
        const group = item?.Asset?.Group?.Name ?? target?.FocusGroup?.Name;
        const record = this.recordFor(target, group);
        if (!record) return next(args);
        return this.canUnlockAsCurrentPlayer(target, record);
      });
      hookGameFunction("InventoryUnlock", HookPriority.OVERRIDE_BEHAVIOR, (args, next) => {
        const [target, itemOrGroup] = args;
        const group = typeof itemOrGroup === "string" ? itemOrGroup : itemOrGroup?.Asset?.Group?.Name;
        const record = this.recordFor(target, group);
        if (!record) return next(args);
        if (this.safewordDepth > 0) return next(args);
        if (this.internalDepth > 0 || this.serverSyncDepth > 0) {
          const internalResult = next(args);
          const internalItem = typeof itemOrGroup === "string" ? target && globalThis.InventoryGet?.(target, itemOrGroup) : itemOrGroup;
          if (internalItem && !internalItem.Property?.LockedBy) unmarkLucyItem(internalItem);
          return internalResult;
        }
        if (!this.canUnlockAsCurrentPlayer(target, record)) {
          const actor = this.adapter.playerMemberNumber();
          if (target?.IsPlayer?.() && actor && !String(record.id).startsWith("marker:")) {
            void this.feature.recordDeniedUnlock(record.id, actor, "InventoryUnlock rejected").catch(() => void 0);
          }
          return void 0;
        }
        const result = next(args);
        if (!target?.IsPlayer?.()) {
          const item = typeof itemOrGroup === "string" ? target && globalThis.InventoryGet?.(target, itemOrGroup) : itemOrGroup;
          if (item && !item.Property?.LockedBy) unmarkLucyItem(item);
        }
        return result;
      });
      hookGameFunctionIfAvailable("DialogCanInspectLock", HookPriority.ADD_BEHAVIOR, (args, next) => {
        const [item] = args;
        if (isLucyItem(item)) return true;
        return next(args);
      });
      hookGameFunctionIfAvailable("DialogGetLockIcon", HookPriority.ADD_BEHAVIOR, (args, next) => {
        const [item] = args;
        const hasLock = globalThis.InventoryItemHasEffect?.(item, "Lock");
        if (hasLock && isLucyItem(item)) return [LUCY_PADLOCK_ASSET];
        return next(args);
      });
    }
    installAppearanceHooks() {
      hookGameFunction("ItemPropertiesCompress", HookPriority.ADD_BEHAVIOR, (args, next) => {
        const result = next(args);
        if (result && isRecord3(result) && isLucyItem(args[0])) {
          result.LucyLock = true;
          const appliedBy = Number(args[0]?.Property?.LucyAppliedBy);
          if (Number.isSafeInteger(appliedBy) && appliedBy > 0) result.LucyAppliedBy = appliedBy;
        }
        return result;
      });
      hookGameFunction("ItemPropertiesDecompress", HookPriority.ADD_BEHAVIOR, (args, next) => {
        const [item, properties] = args;
        const result = next(args);
        if (item?.Property && item.Property.LockedBy === BC_BASE_LOCK && isRecord3(properties) && properties.LucyLock === true) {
          const appliedBy = Number(properties.LucyAppliedBy);
          if (Number.isSafeInteger(appliedBy) && appliedBy > 0) item.Property.LucyAppliedBy = appliedBy;
          markLucyItem(item);
        }
        return result;
      });
      hookGameFunction("ServerAppearanceLoadFromBundle", HookPriority.OVERRIDE_BEHAVIOR, (args, next) => {
        const [target, , bundle] = args;
        if (this.internalDepth > 0 || this.safewordDepth > 0 || !target || !Array.isArray(bundle)) return next(args);
        const records = this.recordsForCharacter(target);
        if (records.length > 0 && !this.bundlePreservesRecords(bundle, records)) {
          this.noteTamper("Incoming appearance bundle omitted or altered a Lucy-locked item.", records[0]?.id);
          return false;
        }
        return next(args);
      });
      hookGameFunction("ChatRoomSyncItem", HookPriority.OBSERVE, (args, next) => {
        const data = args[0];
        const isPlayer = data?.Item?.Target === this.adapter.playerMemberNumber();
        const source = data?.Source;
        const result = this.runServerSync(() => next(args));
        if (isPlayer && this.internalDepth === 0 && !this.isSelfSyncSuppressed()) void this.onAppearanceChanged(validMember3(source) ? source : null);
        return result;
      });
      hookGameFunctionIfAvailable("ChatRoomSyncSingle", HookPriority.OBSERVE, (args, next) => {
        const data = args[0];
        const isPlayer = data?.Character?.MemberNumber === this.adapter.playerMemberNumber();
        const source = data?.SourceMemberNumber;
        const result = this.runServerSync(() => next(args));
        if (isPlayer && this.internalDepth === 0 && !this.isSelfSyncSuppressed()) void this.onAppearanceChanged(validMember3(source) ? source : null);
        return result;
      });
      hookGameFunction("ChatRoomCharacterItemUpdate", HookPriority.ADD_BEHAVIOR, (args, next) => {
        const result = next(args);
        if (args[0]?.IsPlayer?.() && this.internalDepth === 0 && !this.isSelfSyncSuppressed()) void this.onAppearanceChanged(this.adapter.playerMemberNumber());
        return result;
      });
      hookGameFunction("ChatRoomCharacterUpdate", HookPriority.ADD_BEHAVIOR, (args, next) => {
        const result = next(args);
        if (args[0]?.IsPlayer?.() && this.internalDepth === 0 && !this.isSelfSyncSuppressed()) void this.onAppearanceChanged(this.adapter.playerMemberNumber());
        return result;
      });
    }
    installPacketGuards() {
      const inventoryRemove = (args, next) => {
        const target = args[0];
        const items = Array.isArray(args[1]) ? args[1] : [args[1]];
        const groups = items.map((item) => typeof item === "string" ? item : item?.Asset?.Group?.Name);
        if (this.internalDepth === 0 && this.serverSyncDepth === 0 && this.safewordDepth === 0 && groups.some((group) => this.recordFor(target, String(group)))) {
          const affected = groups.map((group) => this.recordFor(target, String(group))).find(Boolean);
          this.noteTamper("Inventory item removal was blocked for a Lucy-locked slot.", affected?.id);
          return [];
        }
        return next(args);
      };
      if (typeof globalThis.InventoryRemoveItems === "function") {
        hookGameFunction("InventoryRemoveItems", HookPriority.OVERRIDE_BEHAVIOR, inventoryRemove);
      } else {
        hookGameFunctionIfAvailable("InventoryRemove", HookPriority.OVERRIDE_BEHAVIOR, inventoryRemove);
      }
      hookGameFunction("InventoryWear", HookPriority.OVERRIDE_BEHAVIOR, (args, next) => {
        const [target, , group] = args;
        if (this.internalDepth === 0 && this.serverSyncDepth === 0 && this.safewordDepth === 0 && this.recordFor(target, String(group))) {
          const affected = this.recordFor(target, String(group));
          this.noteTamper("Replacing a Lucy-locked item was blocked.", affected?.id);
          return this.adapter.getSlot(String(group));
        }
        return next(args);
      });
      hookGameFunction("ServerSend", HookPriority.OVERRIDE_BEHAVIOR, (args, next) => {
        const [command, data] = args;
        if (this.internalDepth > 0 || this.safewordDepth > 0 || !isRecord3(data)) return next(args);
        const me = this.adapter.playerMemberNumber();
        if (command === "ChatRoomCharacterItemUpdate" && validMember3(data.Target) && typeof data.Group === "string") {
          const target = data.Target === me ? globalThis.Player : (globalThis.ChatRoomCharacter ?? []).find((character) => character?.MemberNumber === data.Target);
          const record = this.recordFor(target, data.Group);
          if (record) {
            const property = isRecord3(data.Property) ? data.Property : {};
            const remainsLocked = data.Name === record.itemName && property.LockedBy === BC_BASE_LOCK && property.LockMemberNumber === record.soleKeyholder && property.LucyLock === true;
            const actorIsSoleHolder = me === record.soleKeyholder && me !== record.wearerMemberNumber && me !== record.ownerMemberNumber && !this.isOwnerOfTarget(me, target);
            const legitimateKeyUnlock = actorIsSoleHolder && data.Name === record.itemName && !property.LockedBy && !property.LockMemberNumber && property.LucyLock !== true && !(Array.isArray(property.Effect) && property.Effect.includes("Lock"));
            if (!remainsLocked && !legitimateKeyUnlock) {
              this.noteTamper("A direct item-update packet attempted to remove or alter a Lucy Lock.", record.id);
              return void 0;
            }
          }
        } else if (command === "ChatRoomCharacterUpdate" && typeof data.ID === "string" && Array.isArray(data.Appearance)) {
          const target = data.ID === globalThis.Player?.CharacterID ? globalThis.Player : (globalThis.ChatRoomCharacter ?? []).find((character) => character?.CharacterID === data.ID);
          const records = this.recordsForCharacter(target);
          if (records.length > 0 && !this.bundleAllowsAuthorizedKeyUnlock(data.Appearance, records, me, target)) {
            this.noteTamper("A direct appearance packet attempted to remove or alter a Lucy Lock.", records[0]?.id);
            return void 0;
          }
        }
        return next(args);
      });
    }
    installReleaseGuards() {
      for (const functionName of ["CharacterRelease", "CharacterReleaseTotal", "CharacterReleaseFromLock", "CharacterReleaseNoLock"]) {
        hookGameFunctionIfAvailable(functionName, HookPriority.OVERRIDE_BEHAVIOR, (args, next) => {
          const target = args[0];
          const records = this.recordsForCharacter(target);
          if (records.length > 0 && this.internalDepth === 0 && this.serverSyncDepth === 0 && this.safewordDepth === 0) {
            this.noteTamper(`The ${functionName} release path was blocked for a Lucy-locked character.`, records[0].id);
            return void 0;
          }
          return next(args);
        });
      }
    }
    installCommandGuard() {
      hookGameFunction("CommandExecute", HookPriority.OVERRIDE_BEHAVIOR, (args, next) => {
        if (this.internalDepth > 0 || this.safewordDepth > 0) return next(args);
        const active = this.feature.listLocks().filter((record) => record.status === "active" || record.status === "quarantined");
        const me = this.adapter.playerMemberNumber();
        const command = blockedLucyCommand(
          args[0],
          active.length > 0,
          me,
          (token) => this.resolveRoomTarget(token),
          () => {
            try {
              return globalThis.ChatRoomCanLeave?.() === true;
            } catch {
              return false;
            }
          }
        );
        if (!command) return next(args);
        this.noteTamper(`Cheat command blocked: ${command}`, active[0]?.id);
        return false;
      });
    }
    /** The built-in BC safeword is deliberately never blocked by Lucy Lock. */
    installSafewordHooks() {
      const functions = ["ChatRoomSafewordRevert", "ChatRoomSafewordRelease"];
      const installed = functions.map((name) => hookGameFunctionIfAvailable(
        name,
        HookPriority.TOP,
        (args, next) => this.runSafeword(() => next(args))
      ));
      if (installed.some((value) => !value)) {
        throw new Error("Lucy Lock could not verify both official Bondage Club safeword hooks. Protection was not enabled, so the built-in safeword cannot be accidentally blocked.");
      }
    }
    runSafeword(action) {
      this.safewordDepth++;
      let result;
      try {
        result = action();
      } catch (error) {
        this.safewordDepth--;
        if (this.safewordDepth === 0) this.scheduleSafewordReconcile();
        throw error;
      }
      const finish = () => {
        this.safewordDepth = Math.max(0, this.safewordDepth - 1);
        if (this.safewordDepth === 0) this.scheduleSafewordReconcile();
      };
      if (result instanceof Promise) return result.finally(finish);
      finish();
      return result;
    }
    scheduleSafewordReconcile() {
      window.setTimeout(() => {
        void this.releaseSafewordClearedLocks();
      }, 100);
    }
    async releaseSafewordClearedLocks() {
      let changed = false;
      let saveFailed = false;
      for (const record of this.feature.listLocks()) {
        if (record.status !== "active" && record.status !== "quarantined") continue;
        const read = this.adapter.readSlot(record.itemGroup);
        if (!read.ok) {
          this.setStatus(`Safeword completed, but Lucy could not verify ${record.itemGroup}; its lock record was kept for recovery.`);
          continue;
        }
        const itemWasRemoved = read.item === null;
        const itemWasUnlocked = !itemWasRemoved && this.adapter.isLegitimateUnlock(record);
        if (!itemWasRemoved && !itemWasUnlocked) continue;
        try {
          const result = await this.feature.releaseForSafeword(record.id);
          this.tamperedSince.delete(record.id);
          changed = true;
          if (!result.persisted) saveFailed = true;
        } catch (error) {
          this.setStatus(`Safeword released ${record.itemGroup}, but saving its release failed: ${error instanceof Error ? error.message : String(error)}. The record was retained for recovery.`);
        }
      }
      if (changed) {
        this.adapter.pushAppearance();
        this.network.publishLocal();
        this.setStatus(saveFailed ? "Bondage Club safeword release was honoured for this session, but its saved state could not be updated. Check storage before refreshing." : "Bondage Club safeword release recorded. Lucy Lock did not restore those items.");
      }
    }
    resolveRoomTarget(token) {
      const value = token.trim();
      if (!value) return null;
      if (/^\d+$/.test(value)) {
        const member2 = Number(value);
        return validMember3(member2) ? member2 : null;
      }
      if (/^(self|me)$/i.test(value)) return this.adapter.playerMemberNumber();
      const characters = globalThis.ChatRoomCharacter;
      if (!Array.isArray(characters)) return null;
      const target = characters.find((character) => {
        if (!character) return false;
        let nickname = "";
        try {
          nickname = typeof globalThis.CharacterNickname === "function" ? globalThis.CharacterNickname(character) : "";
        } catch {
        }
        return [character.Name, character.Nickname, nickname].some(
          (name) => typeof name === "string" && name.localeCompare(value, void 0, { sensitivity: "accent" }) === 0
        );
      });
      return validMember3(target?.MemberNumber) ? target.MemberNumber : null;
    }
    installNetworkHandlers() {
      this.listen("lock:request", (data, sender) => {
        const actor = sender?.MemberNumber;
        const requestId = data.requestId;
        const wearer = this.adapter.playerMemberNumber();
        const group = data.itemGroup;
        const itemName = data.itemName;
        if (typeof requestId !== "string" || !/^[A-Za-z0-9._:-]{8,128}$/.test(requestId) || data.wearerMemberNumber !== wearer || !validMember3(actor) || actor === wearer || sender?.IsPlayer?.() || sender?.CanInteract?.() !== true || typeof group !== "string" || !/^Item[A-Za-z0-9]{1,40}$/.test(group) || typeof itemName !== "string" || itemName.length < 1 || itemName.length > 120) return;
        const requester = this.findRoomCharacter(actor);
        if (!requester || this.isOwnerOfTarget(actor, globalThis.Player) || actor === this.adapter.ownerMemberNumber() || this.pendingLockRequests.has(requestId) || this.pendingLockRequests.size >= LOCK_REQUEST_LIMIT) return;
        const slot = this.adapter.readSlot(group);
        if (!slot.ok || !slot.item || slot.item.Asset?.Name !== itemName || slot.item.Property?.LockedBy || slot.item.Property?.Effect?.includes?.("Lock")) {
          this.messaging.send("lock:result", {
            requestId,
            forMember: actor,
            ok: false,
            message: "The selected item is no longer available or is already locked."
          }, actor);
          return;
        }
        let requesterName = String(requester.Name ?? `Member #${actor}`);
        try {
          const nickname = globalThis.CharacterNickname?.(requester);
          if (typeof nickname === "string" && nickname.trim()) requesterName = nickname.trim();
        } catch {
        }
        const receivedAt = Date.now();
        this.pendingLockRequests.set(requestId, {
          requestId,
          requesterMemberNumber: actor,
          requesterName: requesterName.slice(0, 80),
          itemGroup: group,
          itemName,
          receivedAt,
          expiresAt: receivedAt + LOCK_REQUEST_TTL_MS
        });
        this.setStatus(`${requesterName} requested Lucy Lock for ${itemName}. Approve the request in the Locks page to give them the single key.`);
      });
      this.listen("lock:result", (data, sender) => {
        const requestId = data.requestId;
        const me = this.adapter.playerMemberNumber();
        const senderMember = sender?.MemberNumber;
        if (typeof requestId !== "string" || !validMember3(senderMember) || !me || data.forMember !== me || this.outgoingLockRequests.get(requestId)?.wearerMemberNumber !== senderMember || (this.outgoingLockRequests.get(requestId)?.expiresAt ?? 0) <= Date.now() || typeof data.ok !== "boolean" || typeof data.message !== "string") return;
        this.outgoingLockRequests.delete(requestId);
        this.setStatus(data.message.slice(0, 240));
      });
      this.listen("handoff:offer", async (data, sender) => {
        const actor = sender?.MemberNumber;
        const target = data.targetMemberNumber;
        const record = typeof data.lockId === "string" ? this.feature.getLock(data.lockId) : null;
        if (!record || record.status !== "active" || !validMember3(actor) || !validMember3(target) || actor !== record.soleKeyholder || actor === record.wearerMemberNumber || actor === record.ownerMemberNumber || this.adapter.isCurrentOwner(actor) || target === record.wearerMemberNumber || target === this.adapter.ownerMemberNumber()) return;
        try {
          const integrity = this.adapter.inspectLock(record);
          if (!integrity.available || !integrity.intact) throw new Error("The locked item could not be verified as intact; it must be inspected/restored before handing over the key.");
          await this.feature.proposeHandoff(record.id, actor, target);
          this.network.publishLocal();
          this.messaging.send("action:result", { forMember: actor, action: "handoff", ok: true, message: "Handoff invitation recorded. The current key remains active until acceptance." }, actor);
        } catch (error) {
          this.messaging.send("action:result", { forMember: actor, action: "handoff", ok: false, message: error instanceof Error ? error.message : String(error) }, actor);
        }
      });
      this.listen("handoff:accept", async (data, sender) => {
        const actor = sender?.MemberNumber;
        const record = typeof data.lockId === "string" ? this.feature.getLock(data.lockId) : null;
        if (!record || record.status !== "active" || !validMember3(actor) || typeof data.handoffId !== "string" || actor === this.adapter.ownerMemberNumber() || this.adapter.isCurrentOwner(actor)) return;
        if (actor !== record.pendingHandoff?.toMemberNumber) return;
        try {
          const integrity = this.adapter.inspectLock(record);
          if (!integrity.available || !integrity.intact) throw new Error("The locked item could not be verified as intact; handoff was not accepted.");
          this.selfSyncSuppressionUntil = Date.now() + SELF_SYNC_SUPPRESSION_MS;
          const nativeKeyUpdated = this.runInternal(() => this.adapter.updateLockKeyholder(record, actor, false));
          if (!nativeKeyUpdated) throw new Error("Bondage Club rejected the new keyholder. The handoff was not completed.");
          try {
            await this.feature.acceptHandoff(record.id, actor, data.handoffId);
          } catch (error) {
            this.selfSyncSuppressionUntil = Date.now() + SELF_SYNC_SUPPRESSION_MS;
            const rolledBack = this.runInternal(() => this.adapter.updateLockKeyholder({ ...record, soleKeyholder: actor }, record.soleKeyholder, false));
            if (!rolledBack) this.setStatus("Critical: handoff state could not be committed or rolled back; inspect the lock before further use.");
            else this.adapter.pushAppearance();
            throw error;
          }
          this.adapter.pushAppearance();
          this.network.publishLocal();
          this.messaging.send("action:result", { forMember: actor, action: "handoff", ok: true, message: "You are now the sole keyholder." }, actor);
        } catch (error) {
          this.messaging.send("action:result", { forMember: actor, action: "handoff", ok: false, message: error instanceof Error ? error.message : String(error) }, actor);
        }
      });
      this.listen("handoff:cancel", async (data, sender) => {
        const actor = sender?.MemberNumber;
        const record = typeof data.lockId === "string" ? this.feature.getLock(data.lockId) : null;
        if (!record || !validMember3(actor) || typeof data.handoffId !== "string" || actor !== record.soleKeyholder || actor === record.ownerMemberNumber || this.adapter.isCurrentOwner(actor) || actor !== record.pendingHandoff?.fromMemberNumber) return;
        try {
          await this.feature.cancelHandoff(record.id, actor);
          this.network.publishLocal();
        } catch (error) {
          console.warn("[Lucy Lock] Handoff cancellation rejected:", error);
        }
      });
      this.listen("manager:update", async (data, sender) => {
        const actor = sender?.MemberNumber;
        const record = typeof data.lockId === "string" ? this.feature.getLock(data.lockId) : null;
        if (!record || !validMember3(actor) || !validMember3(data.managerMemberNumber) || typeof data.enabled !== "boolean") return;
        if (actor === record.wearerMemberNumber || actor === record.ownerMemberNumber || actor === this.adapter.ownerMemberNumber() || this.adapter.isCurrentOwner(actor) || data.managerMemberNumber === record.wearerMemberNumber || data.managerMemberNumber === record.ownerMemberNumber || data.managerMemberNumber === this.adapter.ownerMemberNumber()) return;
        try {
          await this.feature.setManager(record.id, actor, data.managerMemberNumber, data.enabled);
          this.network.publishLocal();
          this.messaging.send("action:result", { forMember: actor, action: "manager", ok: true, message: "Manager permissions were updated." }, actor);
        } catch (error) {
          this.messaging.send("action:result", { forMember: actor, action: "manager", ok: false, message: error instanceof Error ? error.message : String(error) }, actor);
        }
      });
      this.listen("unlock:request", async (data, sender) => {
        const actor = sender?.MemberNumber;
        const record = typeof data.lockId === "string" ? this.feature.getLock(data.lockId) : null;
        if (!record || record.status !== "active" && record.status !== "quarantined" || !validMember3(actor) || actor === record.wearerMemberNumber || actor === record.ownerMemberNumber || actor !== record.soleKeyholder || this.adapter.isCurrentOwner(actor) || typeof sender?.CanInteract !== "function" || sender.CanInteract() !== true) return;
        try {
          const integrity = this.adapter.inspectLock(record);
          if (!integrity.available || !integrity.intact) throw new Error("The locked item could not be verified as intact; automatic restoration must complete before unlocking.");
          this.selfSyncSuppressionUntil = Date.now() + SELF_SYNC_SUPPRESSION_MS;
          this.runInternal(() => globalThis.InventoryUnlock(globalThis.Player, record.itemGroup));
          const remaining = this.adapter.getSlot(record.itemGroup);
          if (remaining?.Property?.LockedBy || remaining?.Property?.LucyLock) throw new Error("Bondage Club did not confirm the unlock.");
          await this.feature.release(record.id, actor);
          this.adapter.pushAppearance();
          this.network.publishLocal();
          this.messaging.send("action:result", { forMember: actor, action: "unlock", ok: true, message: "Lucy Lock was unlocked successfully." }, actor);
        } catch (error) {
          const message = error instanceof Error ? error.message : String(error);
          this.messaging.send("action:result", { forMember: actor, action: "unlock", ok: false, message }, actor);
          this.setStatus(`Unlock request rejected: ${message}`);
        }
      });
      this.listen("action:result", (data, sender) => {
        const me = this.adapter.playerMemberNumber();
        if (!me || data.forMember !== me || !validMember3(sender?.MemberNumber) || typeof data.ok !== "boolean" || typeof data.message !== "string") return;
        this.setStatus(data.message);
      });
    }
    markerRecord(target, group, item) {
      const wearer = target?.MemberNumber;
      const keyholder = item?.Property?.LockMemberNumber;
      if (!validMember3(wearer) || !validMember3(keyholder) || keyholder === wearer || item?.Property?.LucyLock !== true || item?.Property?.LockedBy !== BC_BASE_LOCK || typeof item?.Asset?.Name !== "string") return null;
      const owner = target?.IsPlayer?.() ? this.adapter.ownerMemberNumber() : target?.Ownership?.MemberNumber;
      const appliedBy = validMember3(item.Property.LucyAppliedBy) ? item.Property.LucyAppliedBy : keyholder;
      return {
        id: `marker:${wearer}:${group}`,
        wearerMemberNumber: wearer,
        ownerMemberNumber: validMember3(owner) ? owner : null,
        itemGroup: group,
        itemName: item.Asset.Name,
        appliedBy,
        soleKeyholder: keyholder,
        managers: [],
        status: "active",
        revision: 0,
        pendingHandoff: null,
        itemSnapshot: null
      };
    }
    /** A BC-synced item marker remains enforceable even when both Lucy registries are missing. */
    markerRecordsForCharacter(target) {
      if (!target || !validMember3(target.MemberNumber)) return [];
      const items = target.IsPlayer?.() ? this.adapter.listEquippedSlots().map((slot) => this.adapter.getSlot(slot.group)).filter(Boolean) : Array.isArray(target.Appearance) ? target.Appearance : [];
      const records = [];
      for (const item of items) {
        const group = item?.Asset?.Group?.Name;
        if (typeof group !== "string") continue;
        const record = this.markerRecord(target, group, item);
        if (record) records.push(record);
      }
      return records;
    }
    recordsForCharacter(target) {
      if (!target) return [];
      const registered2 = target.IsPlayer?.() ? this.feature.listLocks().filter((record) => record.status === "active" || record.status === "quarantined") : this.network.getRemoteLocks().filter((record) => record.wearerMemberNumber === target.MemberNumber);
      const groups = new Set(registered2.map((record) => record.itemGroup));
      return [
        ...registered2,
        ...this.markerRecordsForCharacter(target).filter((record) => !groups.has(record.itemGroup))
      ];
    }
    recordFor(target, group) {
      if (!target || !group) return null;
      const registered2 = target.IsPlayer?.() ? this.feature.listLocks().find((record) => record.itemGroup === group && (record.status === "active" || record.status === "quarantined")) : validMember3(target.MemberNumber) ? this.network.getRemoteLock(target.MemberNumber, group) : null;
      if (registered2) return registered2;
      const item = target.IsPlayer?.() ? this.adapter.getSlot(group) : Array.isArray(target.Appearance) ? target.Appearance.find((entry) => entry?.Asset?.Group?.Name === group) : globalThis.InventoryGet?.(target, group);
      return this.markerRecord(target, group, item);
    }
    canUnlockAsCurrentPlayer(target, record) {
      const actor = this.adapter.playerMemberNumber();
      if (!actor || !record || actor === record.wearerMemberNumber || actor !== record.soleKeyholder || !this.adapter.playerCanInteract()) return false;
      const currentOwner = target?.IsPlayer?.() ? this.adapter.isCurrentOwner(actor) : this.isOwnerOfTarget(actor, target);
      if (currentOwner || actor === record.ownerMemberNumber) return false;
      return true;
    }
    bundlePreservesRecords(bundle, records) {
      for (const record of records) {
        if (record.status !== "active" && record.status !== "quarantined") continue;
        const item = bundle.find((entry) => entry?.Group === record.itemGroup);
        if (!item || item.Name !== record.itemName || item.Property?.LockedBy !== BC_BASE_LOCK || item.Property?.LockMemberNumber !== record.soleKeyholder || item.Property?.LucyLock !== true) return false;
      }
      return true;
    }
    bundleAllowsAuthorizedKeyUnlock(bundle, records, actor, target) {
      if (!actor) return false;
      for (const record of records) {
        if (record.status !== "active" && record.status !== "quarantined") continue;
        const item = bundle.find((entry) => entry?.Group === record.itemGroup);
        if (item && item.Name === record.itemName && item.Property?.LockedBy === BC_BASE_LOCK && item.Property?.LockMemberNumber === record.soleKeyholder && item.Property?.LucyLock === true) continue;
        const authorisedHolder = actor === record.soleKeyholder && actor !== record.wearerMemberNumber && actor !== record.ownerMemberNumber && !this.isOwnerOfTarget(actor, target);
        const cleanUnlock = !!item && item.Name === record.itemName && !item.Property?.LockedBy && !item.Property?.LockMemberNumber && item.Property?.LucyLock !== true && !(Array.isArray(item.Property?.Effect) && item.Property.Effect.includes("Lock"));
        if (!authorisedHolder || !cleanUnlock) return false;
      }
      return true;
    }
    bundlePreservesLucyLocks(bundle) {
      const records = this.feature.listLocks().filter((record) => record.status === "active" || record.status === "quarantined");
      return this.bundlePreservesRecords(bundle, records);
    }
    async onAppearanceChanged(sourceMember) {
      for (const record of this.feature.listLocks()) {
        if (record.status !== "active" && record.status !== "quarantined") continue;
        const integrity = this.adapter.inspectLock(record);
        if (!integrity.available) continue;
        if (integrity.intact) {
          this.tamperedSince.delete(record.id);
          continue;
        }
        if (sourceMember !== null && sourceMember === record.soleKeyholder && !this.adapter.isCurrentOwner(sourceMember) && this.adapter.isLegitimateUnlock(record)) {
          try {
            await this.feature.release(record.id, sourceMember);
            this.tamperedSince.delete(record.id);
            this.network.publishLocal();
            continue;
          } catch {
          }
        }
        if (!this.tamperedSince.has(record.id)) this.tamperedSince.set(record.id, Date.now());
      }
    }
    async reconcileLocal(sourceMember, immediate) {
      await this.onAppearanceChanged(sourceMember);
      if (!immediate) return;
      for (const record of this.feature.listLocks()) {
        if (record.status !== "active" && record.status !== "quarantined") continue;
        const integrity = this.adapter.inspectLock(record);
        if (!integrity.available || integrity.intact) continue;
        await this.repairRecord(record, "Startup reconciliation found a missing or altered locked item.");
      }
    }
    async watchInventory() {
      if (this.internalDepth > 0 || this.isSelfSyncSuppressed()) return;
      const now = Date.now();
      for (const record of this.feature.listLocks()) {
        if (record.status !== "active" && record.status !== "quarantined") continue;
        const integrity = this.adapter.inspectLock(record);
        if (!integrity.available) continue;
        if (integrity.intact) {
          this.tamperedSince.delete(record.id);
          continue;
        }
        const since = this.tamperedSince.get(record.id);
        if (since === void 0) {
          this.tamperedSince.set(record.id, now);
          continue;
        }
        if (now - since >= WATCHDOG_GRACE_MS) await this.repairRecord(record, "Inventory watchdog detected a persistent item mismatch.");
      }
    }
    async repairRecord(record, detail) {
      const now = Date.now();
      const window2 = this.repairWindows.get(record.id) ?? { repairs: [], cooldownUntil: 0 };
      window2.repairs = window2.repairs.filter((time) => now - time <= WATCHDOG_WINDOW_MS2);
      if (now < window2.cooldownUntil || window2.repairs.length >= WATCHDOG_MAX_REPAIRS2) {
        window2.cooldownUntil = Math.max(window2.cooldownUntil, now + WATCHDOG_COOLDOWN_MS2);
        this.repairWindows.set(record.id, window2);
        await this.feature.recordTamper(record.id, `${detail} Repair cooldown active; no automatic overwrite performed.`, false, now);
        return;
      }
      window2.repairs.push(now);
      this.repairWindows.set(record.id, window2);
      try {
        this.selfSyncSuppressionUntil = Date.now() + SELF_SYNC_SUPPRESSION_MS;
        const repaired = this.runInternal(() => this.adapter.restoreLockedItem(record));
        if (!repaired) throw new Error("Saved item snapshot could not be rebuilt.");
        this.tamperedSince.delete(record.id);
        await this.feature.recordTamper(record.id, detail, true, now);
        this.network.publishLocal();
      } catch (error) {
        window2.cooldownUntil = now + WATCHDOG_COOLDOWN_MS2;
        this.repairWindows.set(record.id, window2);
        await this.feature.recordTamper(record.id, `${detail} Restore failed: ${error instanceof Error ? error.message : String(error)}`, false, now);
      }
    }
    noteTamper(detail, recordId) {
      const now = Date.now();
      const records = this.feature.listLocks().filter(
        (record) => (record.status === "active" || record.status === "quarantined") && (!recordId || record.id === recordId)
      );
      for (const record of records) {
        const last = this.lastTamperNotice.get(record.id) ?? 0;
        if (now - last < 1e4) continue;
        this.lastTamperNotice.set(record.id, now);
        console.warn(`[Lucy Lock] ${detail}`);
        void this.feature.recordTamper(record.id, detail, false, now).catch(() => void 0);
      }
      this.setStatus(detail);
    }
    listen(name, handler) {
      this.packetUnsubscribers.push(this.messaging.on(name, handler));
    }
    isOwnerOfTarget(member2, target) {
      try {
        if (typeof target?.IsOwnedByCharacter === "function") {
          const result = target.IsOwnedByCharacter(globalThis.Player);
          if (typeof result === "boolean") return result;
        }
      } catch {
      }
      return target?.Ownership?.MemberNumber === member2;
    }
    setStatus(message) {
      this.lastStatus = message;
      for (const listener of [...this.statusListeners]) listener(message);
    }
    isSelfSyncSuppressed() {
      return Date.now() < this.selfSyncSuppressionUntil;
    }
    runServerSync(action) {
      this.serverSyncDepth++;
      let result;
      try {
        result = action();
      } catch (error) {
        this.serverSyncDepth--;
        throw error;
      }
      if (result instanceof Promise) {
        return result.finally(() => {
          this.serverSyncDepth--;
        });
      }
      this.serverSyncDepth--;
      return result;
    }
    runInternal(action) {
      this.internalDepth++;
      try {
        return action();
      } finally {
        this.internalDepth--;
      }
    }
  };

  // src/runtime/RuntimeManager.ts
  var RuntimeManager = class {
    services = /* @__PURE__ */ new Map();
    register(name, start) {
      if (!name.trim()) throw new Error("Runtime service needs a name.");
      if (this.services.has(name)) throw new Error(`Runtime service already registered: ${name}`);
      this.services.set(name, { name, start, stop: null, status: "registered", error: null });
    }
    async start(name) {
      const service = this.require(name);
      if (service.status === "running" || service.status === "starting") return;
      service.status = "starting";
      service.error = null;
      try {
        service.stop = await service.start() ?? null;
        service.status = "running";
      } catch (error) {
        service.status = "failed";
        service.error = error instanceof Error ? error.message : String(error);
        throw error;
      }
    }
    async startAll() {
      const failures = [];
      for (const name of this.services.keys()) {
        try {
          await this.start(name);
        } catch (error) {
          const detail = error instanceof Error ? error.message : String(error);
          failures.push(`${name}: ${detail}`);
        }
      }
      if (failures.length) throw new Error(`Runtime services failed to start: ${failures.join("; ")}`);
    }
    async stop(name) {
      const service = this.require(name);
      if (service.stop) await service.stop();
      service.stop = null;
      service.status = "stopped";
    }
    async stopAll() {
      for (const name of [...this.services.keys()].reverse()) await this.stop(name);
    }
    status() {
      return [...this.services.values()].map(({ name, status, error }) => ({ name, status, error }));
    }
    require(name) {
      const service = this.services.get(name);
      if (!service) throw new Error(`Unknown runtime service: ${name}`);
      return service;
    }
  };

  // src/runtime/TamperMonitor.ts
  var TamperMonitor = class {
    constructor(options) {
      this.options = options;
      this.now = options.now ?? Date.now;
    }
    options;
    timer = null;
    expected = null;
    repairs = [];
    cooldownUntil = 0;
    checking = false;
    now;
    async start() {
      if (this.timer) return () => this.stop();
      this.expected = await this.options.readFingerprint();
      this.timer = setInterval(() => {
        void this.check();
      }, this.options.intervalMs ?? WATCHDOG_INTERVAL_MS);
      return () => this.stop();
    }
    stop() {
      if (this.timer) clearInterval(this.timer);
      this.timer = null;
    }
    /** Call after a validated, authorised state change to accept its new fingerprint. */
    async refreshBaseline() {
      this.expected = await this.options.readFingerprint();
    }
    async check() {
      if (this.checking) return "busy";
      const now = this.now();
      if (now < this.cooldownUntil) return "cooldown";
      this.checking = true;
      try {
        const observed = await this.options.readFingerprint();
        if (this.expected === null) this.expected = observed;
        if (observed === this.expected) return "clean";
        const windowMs = this.options.repairWindowMs ?? WATCHDOG_WINDOW_MS;
        this.repairs = this.repairs.filter((time) => now - time <= windowMs);
        const limit = this.options.maxRepairsPerWindow ?? WATCHDOG_MAX_REPAIRS;
        const repairAttempt = this.repairs.length + 1;
        await this.options.onTamper({ detectedAt: now, expected: this.expected, observed, repairAttempt });
        if (this.repairs.length >= limit) {
          this.cooldownUntil = now + (this.options.cooldownMs ?? WATCHDOG_COOLDOWN_MS);
          return "cooldown";
        }
        this.repairs.push(now);
        const repaired = await this.options.repairFromTrustedSnapshot();
        if (!repaired) {
          this.cooldownUntil = now + (this.options.cooldownMs ?? WATCHDOG_COOLDOWN_MS);
          return "cooldown";
        }
        return "repaired";
      } finally {
        this.checking = false;
      }
    }
  };

  // src/storage/GameStorage.ts
  var BondageClubExtensionSettingsStorage = class {
    constructor(game = globalThis) {
      this.game = game;
      if (!this.isAvailable()) throw new Error("Bondage Club extension settings are unavailable.");
    }
    game;
    isAvailable() {
      return !!this.game.Player?.ExtensionSettings && typeof this.game.LZString?.compressToBase64 === "function" && typeof this.game.LZString?.decompressFromBase64 === "function" && typeof this.game.ServerPlayerExtensionSettingsSync === "function";
    }
    getItem(key) {
      const raw = this.game.Player?.ExtensionSettings?.[key];
      if (typeof raw !== "string") return null;
      try {
        return this.game.LZString.decompressFromBase64(raw);
      } catch {
        return null;
      }
    }
    setItem(key, value) {
      const compressed = this.game.LZString.compressToBase64(value);
      if (typeof compressed !== "string" || !compressed) throw new Error("Bondage Club storage compression failed.");
      this.game.Player.ExtensionSettings[key] = compressed;
      this.game.ServerPlayerExtensionSettingsSync(key);
    }
    removeItem(key) {
      delete this.game.Player.ExtensionSettings[key];
      this.game.ServerPlayerExtensionSettingsSync(key);
    }
  };
  var MirroredStorage = class {
    constructor(backends) {
      this.backends = backends;
      if (backends.length === 0) throw new Error("At least one storage backend is required.");
    }
    backends;
    getItem(key) {
      const values = this.backends.map((backend) => {
        try {
          return backend.getItem(key);
        } catch {
          return null;
        }
      }).filter((value) => value !== null);
      if (values.length < 2) return values[0] ?? null;
      const parsed = values.map((value) => {
        try {
          const data = JSON.parse(value);
          return { value, revision: Number.isSafeInteger(data.revision) ? Number(data.revision) : -1, valid: data.schemaVersion === 1 };
        } catch {
          return { value, revision: -1, valid: false };
        }
      }).filter((item) => item.valid).sort((a, b) => b.revision - a.revision);
      return parsed[0]?.value ?? values[0] ?? null;
    }
    setItem(key, value) {
      let successes = 0;
      let lastError;
      for (const backend of this.backends) {
        try {
          backend.setItem(key, value);
          successes++;
        } catch (error) {
          lastError = error;
        }
      }
      if (successes === 0) throw lastError instanceof Error ? lastError : new Error("All Lucy Lock storage backends failed.");
    }
    removeItem(key) {
      for (const backend of this.backends) {
        try {
          backend.removeItem(key);
        } catch {
        }
      }
    }
  };

  // src/storage/StorageManager.ts
  function createDefaultState() {
    return {
      schemaVersion: 1,
      revision: 0,
      locks: [],
      audit: [],
      auditAnchor: "GENESIS",
      settings: {
        watchdogEnabled: true,
        watchdogIntervalMs: WATCHDOG_INTERVAL_MS,
        maxRepairsPerWindow: WATCHDOG_MAX_REPAIRS,
        repairWindowMs: WATCHDOG_WINDOW_MS,
        cooldownMs: WATCHDOG_COOLDOWN_MS
      }
    };
  }
  function isObject(value) {
    return typeof value === "object" && value !== null && !Array.isArray(value);
  }
  function validMember4(value) {
    return Number.isSafeInteger(value) && Number(value) > 0;
  }
  function sanitizeLock(value) {
    if (!isObject(value)) return null;
    const owner = value.ownerMemberNumber === null ? null : value.ownerMemberNumber;
    if (typeof value.id !== "string" || value.id.length === 0 || value.id.length > 100 || !validMember4(value.wearerMemberNumber) || !validMember4(value.soleKeyholder) || !validMember4(value.appliedBy) || owner !== null && !validMember4(owner) || value.wearerMemberNumber === value.soleKeyholder || owner === value.soleKeyholder || typeof value.itemGroup !== "string" || !/^Item[A-Za-z0-9]{1,40}$/.test(value.itemGroup) || typeof value.itemName !== "string" || value.itemName.length === 0 || value.itemName.length > 120 || !isLockStatus(value.status) || !Number.isSafeInteger(value.revision) || !Array.isArray(value.managers)) return null;
    const managers = [...new Set(value.managers.filter(validMember4))].filter((member2) => member2 !== value.wearerMemberNumber && member2 !== owner).slice(0, 100);
    let pendingHandoff = null;
    if (isObject(value.pendingHandoff) && typeof value.pendingHandoff.id === "string" && validMember4(value.pendingHandoff.fromMemberNumber) && validMember4(value.pendingHandoff.toMemberNumber) && value.pendingHandoff.fromMemberNumber === value.soleKeyholder && value.pendingHandoff.toMemberNumber !== value.wearerMemberNumber && value.pendingHandoff.toMemberNumber !== owner && Number.isFinite(value.pendingHandoff.createdAt) && Number.isFinite(value.pendingHandoff.expiresAt) && Number(value.pendingHandoff.expiresAt) > Number(value.pendingHandoff.createdAt)) {
      pendingHandoff = {
        id: value.pendingHandoff.id.slice(0, 100),
        fromMemberNumber: Number(value.pendingHandoff.fromMemberNumber),
        toMemberNumber: Number(value.pendingHandoff.toMemberNumber),
        createdAt: Number(value.pendingHandoff.createdAt),
        expiresAt: Number(value.pendingHandoff.expiresAt)
      };
    }
    return {
      id: value.id,
      wearerMemberNumber: Number(value.wearerMemberNumber),
      ownerMemberNumber: owner === null ? null : Number(owner),
      itemGroup: value.itemGroup,
      itemName: value.itemName,
      appliedBy: Number(value.appliedBy),
      soleKeyholder: Number(value.soleKeyholder),
      managers,
      status: value.status,
      revision: Math.max(1, Number(value.revision)),
      createdAt: Number.isFinite(value.createdAt) ? Number(value.createdAt) : 0,
      updatedAt: Number.isFinite(value.updatedAt) ? Number(value.updatedAt) : 0,
      pendingHandoff,
      expectedFingerprint: typeof value.expectedFingerprint === "string" ? value.expectedFingerprint.slice(0, 128) : null,
      itemSnapshot: sanitizeItemSnapshot(value.itemSnapshot, String(value.itemName), String(value.itemGroup))
    };
  }
  function sanitizeItemSnapshot(value, itemName, itemGroup) {
    if (!isObject(value) || value.name !== itemName || value.group !== itemGroup || !isObject(value.property)) return null;
    try {
      if (JSON.stringify(value).length > 15e4) return null;
      return { name: itemName, group: itemGroup, color: value.color ?? null, craft: value.craft ?? null, property: structuredClone(value.property) };
    } catch {
      return null;
    }
  }
  function sanitizeState(raw) {
    if (!isObject(raw) || raw.schemaVersion !== 1 || !Array.isArray(raw.locks)) return null;
    const defaults = createDefaultState();
    const locks = raw.locks.map(sanitizeLock).filter((record) => record !== null).slice(0, 200);
    const auditKinds = /* @__PURE__ */ new Set(["lock_drafted", "lock_draft_discarded", "lock_activated", "handoff_proposed", "handoff_accepted", "handoff_cancelled", "manager_added", "manager_removed", "unlock_denied", "lock_released", "safeword_release", "tamper_detected", "tamper_repair", "runtime_warning"]);
    const audit = Array.isArray(raw.audit) ? raw.audit.slice(-300).filter((event) => isObject(event) && typeof event.id === "string" && typeof event.hash === "string" && typeof event.previousHash === "string" && typeof event.kind === "string" && auditKinds.has(event.kind) && typeof event.at === "number" && Number.isFinite(event.at) && (event.actor === null || event.actor === void 0 || validMember4(event.actor)) && (event.target === null || event.target === void 0 || validMember4(event.target)) && (event.lockId === null || event.lockId === void 0 || typeof event.lockId === "string") && (event.detail === void 0 || typeof event.detail === "string")) : [];
    const settings = isObject(raw.settings) ? raw.settings : {};
    return {
      schemaVersion: 1,
      revision: Number.isSafeInteger(raw.revision) && Number(raw.revision) >= 0 ? Number(raw.revision) : 0,
      locks,
      audit,
      auditAnchor: typeof raw.auditAnchor === "string" ? raw.auditAnchor : "GENESIS",
      settings: {
        watchdogEnabled: settings.watchdogEnabled !== false,
        watchdogIntervalMs: boundedNumber(settings.watchdogIntervalMs, defaults.settings.watchdogIntervalMs, 500, 6e4),
        maxRepairsPerWindow: boundedNumber(settings.maxRepairsPerWindow, defaults.settings.maxRepairsPerWindow, 1, 10),
        repairWindowMs: boundedNumber(settings.repairWindowMs, defaults.settings.repairWindowMs, 5e3, 6e5),
        cooldownMs: boundedNumber(settings.cooldownMs, defaults.settings.cooldownMs, 5e3, 3e5)
      }
    };
  }
  function boundedNumber(value, fallback, min, max) {
    return typeof value === "number" && Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;
  }
  var StorageManager = class {
    constructor(backend, key = STORAGE_KEY, backupKey = STORAGE_BACKUP_KEY) {
      this.backend = backend;
      this.key = key;
      this.backupKey = backupKey;
    }
    backend;
    key;
    backupKey;
    load() {
      const primary = parseAndSanitize(this.backend.getItem(this.key));
      const backup = parseAndSanitize(this.backend.getItem(this.backupKey));
      if (primary && backup) return primary.revision >= backup.revision ? primary : backup;
      return primary ?? backup ?? createDefaultState();
    }
    save(state) {
      const current = this.backend.getItem(this.key);
      if (current) {
        try {
          this.backend.setItem(this.backupKey, current);
        } catch {
        }
      }
      this.backend.setItem(this.key, JSON.stringify(state));
    }
    clear() {
      this.backend.removeItem(this.key);
      this.backend.removeItem(this.backupKey);
    }
    readRaw() {
      return this.backend.getItem(this.key);
    }
  };
  function parseAndSanitize(raw) {
    if (!raw) return null;
    try {
      return sanitizeState(JSON.parse(raw));
    } catch {
      return null;
    }
  }
  function browserStorage() {
    try {
      const storage = globalThis.localStorage;
      const testKey = "__lucy_lock_storage_test__";
      storage.setItem(testKey, "1");
      storage.removeItem(testKey);
      return storage;
    } catch {
      const memory = /* @__PURE__ */ new Map();
      return {
        getItem: (key) => memory.get(key) ?? null,
        setItem: (key, value) => {
          memory.set(key, value);
        },
        removeItem: (key) => {
          memory.delete(key);
        }
      };
    }
  }
  function preferredStorage() {
    const local = browserStorage();
    try {
      const game = new BondageClubExtensionSettingsStorage();
      return new MirroredStorage([game, local]);
    } catch {
      return local;
    }
  }

  // src/ui/styles.ts
  var PANEL_CSS = `
:host{all:initial;position:fixed;inset:0;z-index:2147483647;display:block;pointer-events:auto;color:#fcecf5;font:14px/1.5 Inter,Segoe UI,Arial,sans-serif}
*{box-sizing:border-box}
#window{position:fixed;inset:0;width:100vw;height:100vh;min-height:100vh;display:grid;grid-template-columns:258px minmax(0,1fr);overflow:hidden;background:radial-gradient(ellipse at 75% -15%,#45213a 0%,#1d1220 44%,#100c14 100%);color:#fcecf5}
.sidebar{display:flex;flex-direction:column;min-width:0;padding:24px 16px 18px;border-right:1px solid #45263b;background:linear-gradient(180deg,#211522 0%,#17101a 100%)}
.brand{display:flex;align-items:center;gap:12px;padding:4px 8px 26px}
.logo{width:52px;height:52px;flex:none;object-fit:contain;filter:drop-shadow(0 5px 12px #0007)}
.brand-copy{min-width:0}
.brand b{display:block;color:#ffe7f3;font-size:17px;letter-spacing:.1px}
.brand small{display:block;color:#c991b0;font-size:11px;margin-top:3px}
.sidebar-label{padding:10px 12px;color:#987f90;font-size:10px;font-weight:800;letter-spacing:1.2px}
.tabs{display:flex;flex-direction:column;gap:5px;margin-top:5px}
.tab{width:100%;display:flex;align-items:center;gap:12px;min-height:46px;padding:8px 11px;border:1px solid transparent;border-radius:10px;background:transparent;color:#c8b3c2;font:600 13px/1.2 Inter,Segoe UI,Arial,sans-serif;text-align:left;cursor:pointer;transition:background .15s,border-color .15s,color .15s}
.tab:hover{background:#392238;color:#ffe5f2}
.tab.active{background:linear-gradient(90deg,#5b2b48,#3b2035);border-color:#87456d;color:#fff0f8;box-shadow:inset 3px 0 #f18cbd,0 5px 16px #0002}
.tab-icon{display:grid;place-items:center;flex:none;width:29px;height:29px;border-radius:8px;background:#382236;color:#f2a4c9;font-size:20px;line-height:1}
.tab.active .tab-icon{background:#a8497a;color:#fff1f8}
.tab-label{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sidebar-footer{display:flex;align-items:center;gap:10px;margin-top:auto;padding:14px 10px 2px;border-top:1px solid #392436;color:#d9bdcd}
.sidebar-footer-mark{display:grid;place-items:center;width:30px;height:30px;border:1px solid #6d3e5a;border-radius:9px;background:#321f31;color:#f2a4c9;font-size:11px}
.sidebar-footer b{display:block;font-size:10px;letter-spacing:.8px}
.sidebar-footer small{display:block;color:#987f90;font-size:10px;margin-top:2px}
.workspace{display:flex;flex-direction:column;min-width:0;min-height:0}
.topbar{height:74px;flex:none;display:flex;align-items:center;justify-content:space-between;gap:16px;padding:0 clamp(20px,3vw,46px);border-bottom:1px solid #3c2638;background:#170f19cc}
.breadcrumb{color:#987f90;font-size:12px}
.breadcrumb span{padding:0 8px;color:#69455c}
.breadcrumb b{color:#ffe2f0;font-weight:700}
.top-actions{display:flex;align-items:center;gap:12px}
.version-tag{padding:5px 9px;border:1px solid #56374e;border-radius:99px;color:#cda8bf;font-size:10px;font-weight:700;letter-spacing:.4px}
.btn{border:1px solid #a34f7d;border-radius:9px;background:#642d4e;color:#ffeaf4;padding:9px 13px;font:700 12px Inter,Segoe UI,Arial,sans-serif;cursor:pointer;transition:background .15s,border-color .15s}
.btn:hover{background:#7a385e;border-color:#cf7ca8}
.btn:disabled{opacity:.42;cursor:not-allowed}
.btn.secondary{border-color:#624055;background:#2c1a29;color:#e8cddd}
.btn.secondary:hover{background:#43263c}
.exit-button{display:flex;align-items:center;gap:8px}
.exit-button:first-letter{font-size:18px}
.content{flex:1;min-height:0;overflow:auto;padding:clamp(20px,3vw,46px);scrollbar-color:#69425c transparent;scrollbar-width:thin}
.content>*{max-width:1120px;margin-left:auto;margin-right:auto}
.workspace-footer{flex:none;padding:11px clamp(20px,3vw,46px);border-top:1px solid #382435;color:#806a7c;font-size:9px;letter-spacing:1px;text-align:right}
.page-intro{margin:0 auto 22px;max-width:1120px}
.eyebrow{margin-bottom:7px;color:#d47eaa;font-size:10px;font-weight:800;letter-spacing:1.4px}
.title{margin:0 0 7px;color:#ffe0ef;font-size:25px;line-height:1.2;letter-spacing:-.3px}
.muted{color:#b69bad;font-size:12px}
.notice{padding:13px 15px;margin:14px 0;border:1px solid #81506e;border-radius:11px;background:#321b2c;color:#f0c4da}
.notice.warn{border-color:#96653a;background:#342316;color:#f5d6b1}
.cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:18px auto 26px;max-width:1120px}
.metric,.item{padding:15px;border:1px solid #513044;border-radius:12px;background:linear-gradient(145deg,#281b29,#1c1420);margin-bottom:10px;box-shadow:0 5px 20px #0002}
.metric b{display:block;color:#ffb8d7;font-size:27px;line-height:1.1}
.metric small{display:block;color:#bfa5b7;margin-top:8px;font-size:11px}
.info-card{padding:4px 16px;border:1px solid #493047;border-radius:12px;background:#1d1521}
.section{margin:22px auto;max-width:1120px}
.section h3{margin:0 0 12px;color:#f7c7df;font-size:15px}
.row{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:11px 0;border-bottom:1px solid #382433}
.row:last-child{border-bottom:0}
.row span:last-child{text-align:right;overflow-wrap:anywhere}
.form{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px;padding:18px;border:1px solid #56364d;border-radius:13px;background:#1c1420}
.field{display:flex;flex-direction:column;gap:6px;min-width:0}
.field.full{grid-column:1/-1}
.field label{color:#d8b8cb;font-size:11px;font-weight:700}
.field input,.field select{width:100%;padding:11px 12px;border:1px solid #714260;border-radius:8px;background:#190f19;color:#ffe8f3;font:inherit;min-width:0;color-scheme:dark}
.field input:focus,.field select:focus{outline:2px solid #a94c7d;outline-offset:1px}
.btn{margin:7px 5px 0 0;font-weight:700}
.secondary{border-color:#624055;background:#2c1a29}
.danger{border-color:#a04d62;background:#592337}
.pill{padding:3px 9px;border:1px solid #875173;border-radius:99px;color:#ffc5df;font-size:9px;text-transform:uppercase;white-space:nowrap}
.pill.warning{border-color:#96653a;color:#f5d6b1}
.empty{padding:24px;text-align:center;color:#b69bad;border:1px dashed #69425c;border-radius:11px;background:#1a131d}
.event{padding:11px 0;border-bottom:1px solid #382433}
.event b{color:#ffc7e0}
.toast{position:fixed;right:24px;bottom:24px;max-width:min(440px,calc(100vw - 32px));padding:12px 16px;border:1px solid #c66e9d;border-radius:10px;background:#3e2035;color:#ffe9f4;box-shadow:0 8px 25px #0008;z-index:2147483647}
.hidden{display:none!important}
@media(max-width:850px){
  #window{grid-template-columns:82px minmax(0,1fr)}
  .sidebar{padding:15px 9px}
  .brand{justify-content:center;padding:4px 0 20px}
  .logo{width:48px;height:48px}
  .brand-copy,.sidebar-label,.tab-label,.sidebar-footer>div{display:none}
  .tab{justify-content:center;padding:8px 4px}
  .tab-icon{width:38px;height:38px;font-size:22px}
  .sidebar-footer{justify-content:center;padding:12px 0 0}
  .sidebar-footer-mark{width:36px;height:36px}
}
@media(max-width:620px){
  #window{grid-template-columns:62px minmax(0,1fr)}
  .sidebar{padding:12px 5px}
  .logo{width:42px;height:42px}
  .tab-icon{width:34px;height:34px}
  .topbar{height:62px;padding:0 13px}
  .breadcrumb{font-size:10px}
  .version-tag{display:none}
  .exit-button{padding:7px 9px}
  .exit-button span{display:none}
  .content{padding:18px 13px}
  .cards{grid-template-columns:1fr 1fr}
  .metric:last-child{grid-column:1/-1}
  .form{grid-template-columns:1fr}
  .field.full{grid-column:1}
  .workspace-footer{display:none}
}
`;

  // src/ui/panel.ts
  var LOGO = `<img class="logo" src="${LUCY_PADLOCK_IMAGE}" alt="Lucy Lock" />`;
  var esc = (value) => String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
  var member = (value) => value == null ? "Not set" : `#${value}`;
  var statusLabel = (status) => status === "quarantined" ? "Repair paused" : status;
  var LucyLockPanel = class {
    constructor(feature, runtime, adapter, integration) {
      this.feature = feature;
      this.runtime = runtime;
      this.adapter = adapter;
      this.integration = integration;
      this.persistentDisconnects.push(this.integration.subscribeLocalLockSelection((group) => {
        this.requestedGroup = group;
        this.page = "locks";
        this.mount();
        this.render();
      }));
    }
    feature;
    runtime;
    adapter;
    integration;
    host = null;
    root = null;
    page = "home";
    selected = "";
    requestedGroup = "";
    toastTimer = 0;
    disconnects = [];
    persistentDisconnects = [];
    openedFromExtensions = false;
    /** Open the same full-screen extension workspace used by Divine Padlock. */
    openFromExtensions() {
      this.openedFromExtensions = true;
      this.mount();
      this.render();
    }
    /** The screen uses DOM controls; native canvas frame/click callbacks are intentionally no-ops. */
    run() {
    }
    updateExitLabel() {
      const label = this.root?.querySelector(".exit-button span");
      if (label) label.textContent = this.openedFromExtensions ? "Back to Extensions" : "Close Lucy Lock";
    }
    /** Close the screen and return to Bondage Club's Extensions list, as Divine does. */
    closeScreen() {
      const returnToExtensions = this.openedFromExtensions;
      this.openedFromExtensions = false;
      this.unmount();
      if (!returnToExtensions) return;
      const clear = globalThis.PreferenceSubscreenExtensionsClear;
      if (typeof clear === "function") {
        try {
          const result = clear.call(globalThis);
          if (result && typeof result.catch === "function") {
            result.catch((error) => console.warn("[Lucy Lock] Could not return to the Extensions list.", error));
          }
        } catch (error) {
          console.warn("[Lucy Lock] Could not return to the Extensions list.", error);
        }
      } else {
        console.warn("[Lucy Lock] Bondage Club did not expose PreferenceSubscreenExtensionsClear().");
      }
    }
    mount() {
      if (this.host) {
        this.updateExitLabel();
        this.render();
        return;
      }
      if (!document.body) return;
      this.host = document.createElement("div");
      this.host.id = "lucy-lock-root";
      this.root = this.host.attachShadow({ mode: "open" });
      this.root.innerHTML = "<style>" + PANEL_CSS + '</style><section id="window" class="screen"><aside class="sidebar"><div class="brand">' + LOGO + '<div class="brand-copy"><b>Lucy Lock</b><small>Single-key security \xB7 v' + APP_VERSION + '</small></div></div><div class="sidebar-label">CONTROL CENTRE</div><nav class="tabs" aria-label="Lucy Lock sections"><button class="tab active" data-page="home"><span class="tab-icon" aria-hidden="true">\u2302</span><span class="tab-label">Overview</span></button><button class="tab" data-page="locks"><span class="tab-icon" aria-hidden="true">\u25A3</span><span class="tab-label">Locks</span></button><button class="tab" data-page="key"><span class="tab-icon" aria-hidden="true">\u26BF</span><span class="tab-label">Keys &amp; handoffs</span></button><button class="tab" data-page="access"><span class="tab-icon" aria-hidden="true">\u25C8</span><span class="tab-label">Access</span></button><button class="tab" data-page="log"><span class="tab-icon" aria-hidden="true">\u2261</span><span class="tab-label">Audit log</span></button></nav><div class="sidebar-footer"><span class="sidebar-footer-mark" aria-hidden="true">\u25CF</span><div><b>LOCK MANAGER</b><small>Wearer-side controls</small></div></div></aside><section class="workspace"><header class="topbar"><div class="breadcrumb">Lucy Lock <span>/</span> <b id="page-name">Overview</b></div><div class="top-actions"><span class="version-tag">v' + APP_VERSION + '</span><button class="btn secondary exit-button" data-action="exit" type="button">\xD7 <span>' + (this.openedFromExtensions ? "Back to Extensions" : "Close Lucy Lock") + '</span></button></div></header><main class="content" id="content"></main><footer class="workspace-footer">ONE KEYHOLDER \xB7 NO OWNER UNLOCK EXCEPTION \xB7 LOCAL CLIENT ENFORCEMENT</footer></section><div id="toast" class="toast hidden" role="status"></div></section>';
      document.body.appendChild(this.host);
      this.root.addEventListener("click", (event) => {
        void this.click(event);
      });
      this.root.addEventListener("submit", (event) => {
        void this.submit(event);
      });
      this.root.addEventListener("change", (event) => {
        const target = event.target;
        if (target instanceof HTMLSelectElement && target.id === "access-record") {
          this.selected = target.value;
          this.render();
        }
      });
      this.disconnects.push(this.integration.network.subscribe(() => this.render()));
      this.disconnects.push(this.integration.subscribeStatus((message) => {
        this.toast(message);
        this.render();
      }));
      this.render();
    }
    /** Refresh content after data changes or a viewport resize. */
    refresh() {
      this.render();
    }
    /** Remove the full-screen screen and release screen-scoped subscriptions. */
    unmount() {
      for (const disconnect of this.disconnects.splice(0)) disconnect();
      if (this.toastTimer) window.clearTimeout(this.toastTimer);
      this.toastTimer = 0;
      this.host?.remove();
      this.host = null;
      this.root = null;
      this.openedFromExtensions = false;
    }
    /** Final teardown on pagehide. */
    dispose() {
      this.unmount();
      for (const disconnect of this.persistentDisconnects.splice(0)) disconnect();
    }
    localLocks() {
      return this.feature.listLocks().filter((record) => record.status === "active" || record.status === "quarantined");
    }
    remoteLocks() {
      return this.integration.network.getRemoteLocks();
    }
    findLocal(id) {
      return this.feature.getLock(id);
    }
    findRemote(ref) {
      if (!ref.startsWith("remote:")) return null;
      const [, memberText, group] = ref.split(":");
      const wearer = Number(memberText);
      return Number.isSafeInteger(wearer) && group ? this.integration.network.getRemoteLock(wearer, group) : null;
    }
    render() {
      if (!this.root) return;
      const pageNames = {
        home: "Overview",
        locks: "Locks",
        key: "Keys & handoffs",
        access: "Access",
        log: "Audit log"
      };
      const pageName = this.root.querySelector("#page-name");
      if (pageName) pageName.textContent = pageNames[this.page];
      for (const button of this.root.querySelectorAll("[data-page]")) {
        button.classList.toggle("active", button.dataset.page === this.page);
      }
      const content = this.root.querySelector("#content");
      if (!content) return;
      const locks = this.localLocks();
      const remote = this.remoteLocks();
      const pendingRequests = this.integration.listPendingLockRequests();
      const selectedLocal = this.selected.startsWith("local:") ? this.findLocal(this.selected.slice(6)) : null;
      const selectedRemote = this.findRemote(this.selected);
      const me = this.adapter.playerMemberNumber();
      if (this.page === "home") {
        const runtime = this.runtime.status();
        const active = locks.filter((record) => record.status === "active").length;
        const failedServices = runtime.filter((item) => item.status === "failed");
        const failureDetail = failedServices.map((item) => item.name + ": " + (item.error ?? "unknown error")).join("; ");
        content.innerHTML = `
        <section class="page-intro">
          <div class="eyebrow">PERSONAL LOCKING</div>
          <h1 class="title">Your lock overview</h1>
          <p class="muted">Manage your Lucy Locks, sole keyholders, handoffs and access from one place.</p>
        </section>
        <div class="cards">
          <div class="metric"><b>${active}</b><small>Active locks on you</small></div>
          <div class="metric"><b>${remote.length}</b><small>Locks in this room</small></div>
          <div class="metric"><b>${this.feature.getState().audit.length}</b><small>Audit events</small></div>
        </div>
        ${failedServices.length ? `<div class="notice warn"><b>Some services could not start.</b><div>${esc(failureDetail)}</div></div>` : ""}
        <div class="section">
          <h3>Current player</h3>
          <div class="info-card">
            <div class="row"><span class="muted">Member number</span><span>${member(me)}</span></div>
            <div class="row"><span class="muted">Room</span><span>${this.adapter.isInRoom() ? "Connected" : "Not in room"}</span></div>
            <div class="row"><span class="muted">ExtensionSettings</span><span>${this.adapter.hasExtensionSettingsBridge() ? "Connected" : "Unavailable"}</span></div>
            <div class="row"><span class="muted">Current owner</span><span>${member(this.adapter.ownerMemberNumber())}</span></div>
          </div>
        </div>
        <div class="notice"><b>Keyholder policy</b><br>The assigned keyholder is the only ordinary unlocker. The wearer and current Bondage Club owner do not receive an unlock exception. Managers can manage access but cannot unlock or transfer the sole key.</div>
        <p class="muted">Lucy Lock is client-side protection. It can enforce normal game actions while the wearer's mod is running, but it is not server-authoritative.</p>`;
      } else if (this.page === "locks") {
        const available = this.adapter.listEquippedSlots().filter((slot) => !slot.locked);
        content.innerHTML = `
        <h2 class="title">Apply a Lucy Lock</h2>
        <p class="muted">Choose an item currently worn by you and the one member who will hold its key. You can also approve an application request from someone in the room.</p>
        <div class="section">
          <h3>Incoming application requests</h3>
          <p class="muted">Approving a request applies the lock on your client and gives the requester the single key. Nothing is applied before you approve.</p>
          ${pendingRequests.map((request) => `<div class="item">
            <div class="row"><b>${esc(request.itemName)}</b><span class="pill warning">Awaiting approval</span></div>
            <div class="row"><span class="muted">Requested by</span><span>${esc(request.requesterName)} \xB7 ${member(request.requesterMemberNumber)}</span></div>
            <div class="row"><span class="muted">Slot</span><span>${esc(request.itemGroup)}</span></div>
            <div class="row"><span class="muted">Expires</span><span>${new Date(request.expiresAt).toLocaleTimeString()}</span></div>
            <div class="row">
              <button class="btn" data-action="accept-lock-request" data-id="${esc(request.requestId)}">Approve & give key</button>
              <button class="btn secondary" data-action="reject-lock-request" data-id="${esc(request.requestId)}">Decline</button>
            </div>
          </div>`).join("") || `<div class="empty">No incoming Lucy Lock requests.</div>`}
        </div>
        ${this.requestedGroup ? `<div class="notice">Selected from the padlock menu: ${esc(this.requestedGroup)}. Choose the sole keyholder below.</div>` : ""}
        <form class="section form" data-form="create">
          <div class="field full"><label>Currently worn, unlocked item</label>
            <select name="group" required ${available.length ? "" : "disabled"}>
              ${available.map((slot) => `<option value="${esc(slot.group)}" ${this.requestedGroup === slot.group ? "selected" : ""}>${esc(slot.itemName)} \xB7 ${esc(slot.group)}</option>`).join("")}
            </select>
          </div>
          <div class="field full"><label>Sole keyholder member number</label><input name="holder" type="number" min="1" step="1" placeholder="Member number" required></div>
          <div class="field full"><button class="btn" type="submit" ${this.integration.isReady() && available.length ? "" : "disabled"}>Apply and verify Lucy Lock</button></div>
        </form>
        ${available.length ? "" : `<div class="empty">No unlocked worn item slots are available. Equip an item first, or unlock the item using its existing lock.</div>`}
        <div class="section"><h3>Your locks</h3>
          ${locks.map((record) => `<div class="item">
            <div class="row"><b>${esc(record.itemName)}</b><span class="pill ${record.status === "quarantined" ? "warning" : ""}">${esc(statusLabel(record.status))}</span></div>
            <div class="row"><span class="muted">Slot</span><span>${esc(record.itemGroup)}</span></div>
            <div class="row"><span class="muted">Sole keyholder</span><span>${member(record.soleKeyholder)}</span></div>
            <div class="row"><span class="muted">BC owner</span><span>${member(record.ownerMemberNumber)} \xB7 no unlock key</span></div>
            <button class="btn secondary" data-action="select-local" data-id="${esc(record.id)}">Manage access</button>
          </div>`).join("") || `<div class="empty">You do not currently have any Lucy Locks.</div>`}
        </div>
        ${selectedLocal ? `<div class="notice">Selected: ${esc(selectedLocal.itemName)} \xB7 ${esc(selectedLocal.itemGroup)}. The only person who can unlock it is ${member(selectedLocal.soleKeyholder)}. The wearer cannot use their own key.</div>` : ""}`;
      } else if (this.page === "key") {
        const holderLocks = remote.filter((record) => me === record.soleKeyholder && me !== record.ownerMemberNumber && me !== record.wearerMemberNumber);
        const invitations = remote.filter((record) => record.pendingHandoff?.toMemberNumber === me && me !== record.ownerMemberNumber);
        const pendingOutgoing = remote.filter((record) => record.pendingHandoff?.fromMemberNumber === me && record.soleKeyholder === me);
        content.innerHTML = `
        <h2 class="title">Your keys and handoffs</h2>
        <p class="muted">A handoff is only completed when the invited member accepts. The current holder remains the only keyholder until then.</p>
        <div class="section"><h3>Locks you hold a key to</h3>
          ${holderLocks.map((record) => this.renderRemoteKeyCard(record, me, "holder")).join("") || `<div class="empty">No active Lucy Lock keys are assigned to you in this room.</div>`}
        </div>
        <div class="section"><h3>Handoff invitations to you</h3>
          ${invitations.map((record) => this.renderRemoteKeyCard(record, me, "invitee")).join("") || `<div class="empty">No pending handoff invitations.</div>`}
        </div>
        <div class="section"><h3>Your outgoing handoffs</h3>
          ${pendingOutgoing.map((record) => this.renderRemoteKeyCard(record, me, "sender")).join("") || `<div class="empty">You have not offered any pending handoffs.</div>`}
        </div>
        <div class="section"><h3>Locks on you</h3>
          ${locks.map((record) => `<div class="item"><b>${esc(record.itemName)}</b><div class="row"><span class="muted">Keyholder</span><span>${member(record.soleKeyholder)}</span></div><div class="muted">You cannot unlock this lock from the wearer account.</div></div>`).join("") || `<div class="empty">No Lucy Locks are currently registered on you.</div>`}
        </div>`;
      } else if (this.page === "access") {
        const candidates = [
          ...locks.map((record2) => ({ ref: `local:${record2.id}`, label: `${record2.itemName} \xB7 on you`, record: record2, remote: false })),
          ...remote.map((record2) => ({ ref: `remote:${record2.wearerMemberNumber}:${record2.itemGroup}`, label: `${record2.itemName} \xB7 wearer ${record2.wearerMemberNumber}`, record: record2, remote: true }))
        ];
        const selected = candidates.find((item) => item.ref === this.selected) ?? candidates[0] ?? null;
        const record = selected?.record ?? null;
        content.innerHTML = `
        <h2 class="title">Permission management</h2>
        <p class="muted">Managers can inspect and change access settings. A manager never receives the sole key and cannot unlock or hand it off.</p>
        ${candidates.length ? `<div class="field"><label>Lock record</label><select id="access-record">${candidates.map((item) => `<option value="${esc(item.ref)}" ${item.ref === selected?.ref ? "selected" : ""}>${esc(item.label)}</option>`).join("")}</select></div>` : `<div class="empty">No local or room lock records are available.</div>`}
        ${record && selected ? `
          <div class="section"><div class="row"><span class="muted">Sole keyholder</span><span>${member(record.soleKeyholder)}</span></div>
            <div class="row"><span class="muted">BC owner</span><span>${member(record.ownerMemberNumber)} \xB7 cannot unlock</span></div>
            <div class="row"><span class="muted">Wearer</span><span>${member(record.wearerMemberNumber)}</span></div>
          </div>
          <div class="section"><h3>Managers</h3>
            ${record.managers.map((id) => `<div class="row"><span>${member(id)}</span><button class="btn secondary" data-action="remove-manager" data-ref="${esc(selected.ref)}" data-id="${id}">Remove</button></div>`).join("") || `<p class="muted">No managers assigned.</p>`}
            <form class="section" data-form="manager" data-ref="${esc(selected.ref)}">
              <div class="field"><label>Add manager member number</label><input name="manager" type="number" min="1" step="1" required></div>
              <button class="btn secondary" type="submit">Grant management</button>
            </form>
          </div>
        ` : ""}`;
      } else {
        const events = [...this.feature.getState().audit].reverse();
        void this.feature.auditIsValid().then((valid) => {
          const element = this.root?.querySelector("#audit-valid");
          if (element) element.textContent = valid ? "Valid" : "Invalid / edited";
        });
        content.innerHTML = `
        <h2 class="title">Audit history</h2>
        <p class="muted">Hash-linked SHA-256 events make edits visible. This is tamper-evident, not a server-side trust anchor.</p>
        <div class="row"><span class="muted">Chain status</span><span id="audit-valid">Checking\u2026</span></div>
        ${events.slice(0, 60).map((event) => `<div class="event"><b>${esc(event.kind.replaceAll("_", " "))}</b>
          <div class="muted">${new Date(event.at).toLocaleString()} \xB7 actor ${member(event.actor)} \xB7 ${esc(event.detail)}</div>
          <div class="muted">${esc(event.hash.slice(0, 18))}\u2026</div>
        </div>`).join("") || `<div class="empty">No audit events have been recorded.</div>`}`;
      }
    }
    renderRemoteKeyCard(record, me, kind) {
      const pending = record.pendingHandoff;
      const expired = !!pending && Date.now() > pending.expiresAt;
      return `<div class="item">
      <div class="row"><b>${esc(record.itemName)}</b><span class="pill">${esc(record.status)}</span></div>
      <div class="row"><span class="muted">Wearer</span><span>${member(record.wearerMemberNumber)}</span></div>
      <div class="row"><span class="muted">Sole keyholder</span><span>${member(record.soleKeyholder)}</span></div>
      <div class="row"><span class="muted">Owner</span><span>${member(record.ownerMemberNumber)} \xB7 no unlock key</span></div>
      ${kind === "holder" ? `
        <button class="btn" data-action="unlock" data-wearer="${record.wearerMemberNumber}" data-group="${esc(record.itemGroup)}">Request unlock</button>
        ${pending ? `<div class="notice">Handoff pending to ${member(pending.toMemberNumber)}${expired ? " \xB7 expired" : ` \xB7 expires ${new Date(pending.expiresAt).toLocaleString()}`}<button class="btn secondary" data-action="cancel-handoff" data-wearer="${record.wearerMemberNumber}" data-group="${esc(record.itemGroup)}">Cancel offer</button></div>` : `
          <form class="form handoff-form" data-form="handoff" data-wearer="${record.wearerMemberNumber}" data-group="${esc(record.itemGroup)}">
            <div class="field"><label>New keyholder #</label><input name="target" type="number" min="1" step="1" required></div>
            <button class="btn" type="submit">Offer key handoff</button>
          </form>`}
      ` : kind === "invitee" ? `
        <div class="notice">${expired ? "This invitation has expired." : `You have been invited to become the sole keyholder. Expires ${new Date(pending.expiresAt).toLocaleString()}.`}
          <button class="btn" data-action="accept-handoff" data-wearer="${record.wearerMemberNumber}" data-group="${esc(record.itemGroup)}" ${expired ? "disabled" : ""}>Accept invitation</button>
        </div>
      ` : `<div class="notice">${expired ? "This invitation has expired." : `Waiting for ${member(pending.toMemberNumber)} to accept.`}</div>`}
    </div>`;
    }
    async submit(event) {
      const form = event.target;
      if (!(form instanceof HTMLFormElement)) return;
      event.preventDefault();
      const data = new FormData(form);
      const actor = this.adapter.playerMemberNumber();
      try {
        if (form.dataset.form === "create") {
          const group = String(data.get("group") ?? "");
          const keyholder = Number(data.get("holder"));
          const record = await this.integration.createLock(group, keyholder);
          this.requestedGroup = "";
          this.selected = `local:${record.id}`;
          this.page = "locks";
          this.toast(`Lucy Lock applied and verified on ${record.itemGroup}.`);
        } else if (form.dataset.form === "handoff") {
          const wearer = Number(form.dataset.wearer);
          const group = String(form.dataset.group ?? "");
          const record = this.integration.network.getRemoteLock(wearer, group);
          if (!record) throw new Error("That room lock is no longer available.");
          const target = Number(data.get("target"));
          if (target === this.adapter.ownerMemberNumber()) throw new Error("The Bondage Club owner cannot receive the Lucy Lock key.");
          if (!this.integration.offerHandoff(record, target)) throw new Error("The handoff could not be sent. Check that you are the sole keyholder and that you are in the same room as the wearer.");
        } else if (form.dataset.form === "manager") {
          if (!actor) throw new Error("Bondage Club member number not detected.");
          const ref = String(form.dataset.ref ?? "");
          const manager = Number(data.get("manager"));
          if (manager === this.adapter.ownerMemberNumber()) throw new Error("The Bondage Club owner cannot be added as a Lucy Lock manager.");
          if (ref.startsWith("local:")) {
            const id = ref.slice(6);
            const record = this.findLocal(id);
            if (record && manager === record.ownerMemberNumber) throw new Error("The Bondage Club owner cannot be added as a Lucy Lock manager.");
            await this.feature.setManager(id, actor, manager, true);
          } else {
            const record = this.findRemote(ref);
            if (!record || manager === record.ownerMemberNumber || !this.integration.updateRemoteManager(record, manager, true)) {
              throw new Error("Manager access could not be updated. Only the keyholder or an existing manager can change this list.");
            }
          }
          this.toast(`Management access updated for ${member(manager)}.`);
        }
      } catch (error) {
        this.toast(error instanceof Error ? error.message : String(error));
      }
      this.render();
    }
    async click(event) {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const navigation = target.closest("[data-page]");
      if (navigation?.dataset.page) {
        this.page = navigation.dataset.page;
        this.render();
        return;
      }
      const button = target.closest("[data-action]");
      if (!button) return;
      const action = button.dataset.action;
      if (action === "exit") {
        this.closeScreen();
        return;
      }
      try {
        if (action === "select-local") {
          this.selected = "local:" + (button.dataset.id ?? "");
          this.page = "access";
        } else if (action === "accept-lock-request") {
          const record = await this.integration.acceptLockRequest(String(button.dataset.id ?? ""));
          this.selected = "local:" + record.id;
          this.page = "locks";
          this.toast("Approved. Member #" + record.soleKeyholder + " is now the sole keyholder.");
        } else if (action === "reject-lock-request") {
          if (!this.integration.rejectLockRequest(String(button.dataset.id ?? ""))) {
            throw new Error("That lock request has expired or is no longer available.");
          }
          this.toast("Lucy Lock request declined.");
        } else if (action === "unlock") {
          const record = this.integration.network.getRemoteLock(Number(button.dataset.wearer), String(button.dataset.group ?? ""));
          if (!record || !this.integration.requestUnlock(record)) {
            throw new Error("Unlock request was not sent. You must be the current sole keyholder, not the wearer or their owner, and share a room with them.");
          }
        } else if (action === "accept-handoff" || action === "cancel-handoff") {
          const record = this.integration.network.getRemoteLock(Number(button.dataset.wearer), String(button.dataset.group ?? ""));
          if (!record) throw new Error("That handoff invitation is no longer available.");
          const sent = action === "accept-handoff" ? this.integration.network.acceptHandoff(record) : this.integration.network.cancelHandoff(record);
          if (!sent) throw new Error("The handoff action could not be sent. Check the invitation and your current keyholder permissions.");
          this.toast(action === "accept-handoff" ? "Acceptance sent; waiting for the wearer to confirm the new key." : "Cancellation sent.");
        } else if (action === "remove-manager") {
          const ref = String(button.dataset.ref ?? "");
          const manager = Number(button.dataset.id);
          if (ref.startsWith("local:")) {
            const actor = this.adapter.playerMemberNumber();
            if (!actor) throw new Error("Player identity not detected.");
            await this.feature.setManager(ref.slice(6), actor, manager, false);
          } else {
            const record = this.findRemote(ref);
            if (!record || !this.integration.updateRemoteManager(record, manager, false)) {
              throw new Error("Manager could not be removed. Only the keyholder or a current manager can edit this list.");
            }
          }
          this.toast("Manager " + member(manager) + " removed.");
        }
      } catch (error) {
        this.toast(error instanceof Error ? error.message : String(error));
      }
      this.render();
    }
    toast(message) {
      const element = this.root?.querySelector("#toast");
      if (!element) return;
      element.textContent = message;
      element.classList.remove("hidden");
      window.clearTimeout(this.toastTimer);
      this.toastTimer = window.setTimeout(() => element.classList.add("hidden"), 5e3);
    }
  };

  // src/ui/settingsMenu.ts
  var registered = false;
  function registerSettingsMenu(panel) {
    if (registered) return true;
    const register = globalThis.PreferenceRegisterExtensionSetting;
    if (typeof register !== "function") return false;
    register.call(globalThis, {
      Identifier: "LUCY_LOCK",
      ButtonText: `${APP_NAME} Settings`,
      Image: LUCY_PADLOCK_IMAGE,
      load: () => panel.openFromExtensions(),
      // All screen widgets are DOM-driven; they handle their own click events.
      run: () => panel.run(),
      click: () => void 0,
      resize: () => panel.refresh(),
      unload: () => panel.unmount(),
      // Match Divine's screen flow: the screen's Back button calls
      // PreferenceSubscreenExtensionsClear() before returning to the list.
      exit: () => false
    });
    registered = true;
    return true;
  }

  // src/index.ts
  var GUARD = /* @__PURE__ */ Symbol.for("lucy-lock.runtime.v0.2.9");
  function publishStatus(state, message, panel) {
    window.LucyLockStatus = {
      version: APP_VERSION,
      state,
      message,
      ...panel ? { open: () => panel.openFromExtensions() } : {}
    };
    if (state === "error") console.error("[" + APP_NAME + "] " + message);
    else if (state === "warning") console.warn("[" + APP_NAME + "] " + message);
  }
  async function waitForLoggedInPlayer(adapter) {
    const waitForLogin = globalThis.ServerIsLoggedInAsync;
    if (typeof waitForLogin === "function") {
      try {
        await waitForLogin.call(globalThis);
      } catch {
      }
    }
    await adapter.waitForPlayer();
  }
  async function waitForPreferenceRegistrationApi() {
    while (typeof globalThis.PreferenceRegisterExtensionSetting !== "function") {
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
  }
  async function boot() {
    const guarded = window;
    if (guarded[GUARD]) return;
    guarded[GUARD] = true;
    window.LucyLockStatus = {
      version: APP_VERSION,
      state: "loading",
      message: "Waiting for Bondage Club login."
    };
    try {
      try {
        registerLucyMod();
      } catch (error) {
        console.warn("[" + APP_NAME + "] Early Mod SDK registration failed; will retry after login.", error);
      }
      const adapter = new BondageClubAdapter();
      await waitForLoggedInPlayer(adapter);
      const storage = new StorageManager(preferredStorage());
      const initial = storage.load();
      storage.save(initial);
      const runtime = new RuntimeManager();
      let monitor = null;
      const feature = new PadlockFeature(
        initial,
        (state) => storage.save(state),
        async () => {
          await monitor?.refreshBaseline();
        }
      );
      const integration = new LockIntegration(feature, adapter);
      const features = new FeatureRegistry();
      features.register({
        id: "padlock-core",
        name: "Padlock Engine",
        description: "Lock registry, strict permissions, accepted handoffs and audit history.",
        start: () => () => void 0
      });
      monitor = new TamperMonitor({
        readFingerprint: async () => sha256Hex(storage.readRaw() ?? "<empty-storage>"),
        repairFromTrustedSnapshot: () => feature.restoreLastKnownGood(),
        onTamper: (event) => {
          console.warn("[" + APP_NAME + "] Persistent-state mismatch detected.", {
            repairAttempt: event.repairAttempt,
            detectedAt: event.detectedAt
          });
        },
        intervalMs: initial.settings.watchdogIntervalMs,
        maxRepairsPerWindow: initial.settings.maxRepairsPerWindow,
        repairWindowMs: initial.settings.repairWindowMs,
        cooldownMs: initial.settings.cooldownMs
      });
      for (const registeredFeature of features.list()) {
        runtime.register(registeredFeature.id, registeredFeature.start);
      }
      runtime.register("game-integration", () => integration.start());
      if (initial.settings.watchdogEnabled) {
        runtime.register("storage-integrity-watchdog", () => monitor.start());
      }
      const panel = new LucyLockPanel(feature, runtime, adapter, integration);
      let preferencesRegistered = false;
      let preferenceError = null;
      const preferenceRegistration = waitForPreferenceRegistrationApi().then(() => {
        if (!registerSettingsMenu(panel)) {
          throw new Error("PreferenceRegisterExtensionSetting was available but Lucy Lock was not registered.");
        }
        preferencesRegistered = true;
        if (integration.isReady()) {
          publishStatus("ready", "Lucy Lock and its native Extensions screen are registered.", panel);
        }
      }).catch((error) => {
        preferenceError = error instanceof Error ? error.message : String(error);
        publishStatus("warning", "Preferences > Extensions registration failed: " + preferenceError, panel);
      });
      window.addEventListener("pagehide", () => {
        panel.dispose();
        void runtime.stopAll();
      }, { once: true });
      try {
        await runtime.startAll();
        if (integration.isReady() && preferencesRegistered) {
          publishStatus("ready", "Lucy Lock is ready.", panel);
        } else if (integration.isReady()) {
          publishStatus(
            "warning",
            preferenceError ? "The lock engine is active, but Extensions registration failed: " + preferenceError : "The lock engine is active; Bondage Club's Extensions registration API has not appeared yet.",
            panel
          );
        } else {
          const failed = runtime.status().filter((item) => item.status === "failed").map((item) => item.name + ": " + (item.error ?? "unknown error")).join("; ");
          publishStatus("error", failed || "Lucy Lock did not finish starting its Bondage Club integration.", panel);
        }
      } catch (error) {
        const detail = error instanceof Error ? error.message : String(error);
        const failures = runtime.status().filter((item) => item.status === "failed").map((item) => item.name + ": " + (item.error ?? "unknown error")).join("; ");
        publishStatus("error", failures || detail, panel);
      }
      void preferenceRegistration;
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      publishStatus("error", "Lucy Lock boot failed: " + detail);
    }
  }
  if (typeof window !== "undefined" && typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => {
        void boot();
      }, { once: true });
    } else {
      void boot();
    }
  }
})();
//# sourceMappingURL=bundle.js.map
