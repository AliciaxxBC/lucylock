import { APP_VERSION } from "../config.js";
import type { PublicLockRecord } from "../platform/LockNetwork.js";
import type { PadlockFeature } from "../features/padlock/index.js";
import type { RuntimeManager } from "../runtime/RuntimeManager.js";
import type { BondageClubAdapter } from "../platform/BondageClubAdapter.js";
import type { LockIntegration } from "../platform/LockIntegration.js";
import { PANEL_CSS } from "./styles.js";
import { LUCY_PADLOCK_IMAGE } from "../platform/LucyAsset.js";

const LOGO = `<img class="logo" src="${LUCY_PADLOCK_IMAGE}" alt="Lucy Lock" />`;
type Page = "home" | "locks" | "key" | "access" | "log";
type LocalRecord = ReturnType<PadlockFeature["listLocks"]>[number];

const esc = (value: unknown) => String(value ?? "").replace(/[&<>"']/g, character => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
})[character]!);
const member = (value: number | null | undefined) => value == null ? "Not set" : `#${value}`;
const statusLabel = (status: string) => status === "quarantined" ? "Repair paused" : status;

export class LucyLockPanel {
  private host: HTMLDivElement | null = null;
  private root: ShadowRoot | null = null;
  private page: Page = "home";
  private selected = "";
  private requestedGroup = "";
  private toastTimer = 0;
  private readonly disconnects: Array<() => void> = [];
  private readonly persistentDisconnects: Array<() => void> = [];
  private openedFromExtensions = false;

  constructor(
    private readonly feature: PadlockFeature,
    private readonly runtime: RuntimeManager,
    private readonly adapter: BondageClubAdapter,
    private readonly integration: LockIntegration
  ) {
    // Listen for the native padlock picker even while the settings screen is closed.
    this.persistentDisconnects.push(this.integration.subscribeLocalLockSelection(group => {
      this.openedFromExtensions = false;
      this.requestedGroup = group;
      this.page = "locks";
      this.mount();
      this.render();
      this.toast("Lucy Lock selected. Choose the sole keyholder and apply the lock.");
    }));
  }

  /** Open the same full-screen extension workspace used by Divine Padlock. */
  openFromExtensions(): void {
    this.openedFromExtensions = true;
    this.mount();
    this.render();
  }

  /** The screen uses DOM controls; native canvas frame/click callbacks are intentionally no-ops. */
  run(): void {}

  /** Close the screen and return to Bondage Club's Extensions list, as Divine does. */
  closeScreen(): void {
    const returnToExtensions = this.openedFromExtensions;
    this.openedFromExtensions = false;
    this.unmount();
    if (!returnToExtensions) return;

    const clear = (globalThis as any).PreferenceSubscreenExtensionsClear;
    if (typeof clear === "function") {
      try {
        const result = clear.call(globalThis);
        if (result && typeof result.catch === "function") {
          result.catch((error: unknown) => console.warn("[Lucy Lock] Could not return to the Extensions list.", error));
        }
      } catch (error) {
        console.warn("[Lucy Lock] Could not return to the Extensions list.", error);
      }
    } else {
      console.warn("[Lucy Lock] Bondage Club did not expose PreferenceSubscreenExtensionsClear().");
    }
  }

  mount(): void {
    if (this.host) {
      this.render();
      return;
    }
    if (!document.body) return;
    this.host = document.createElement("div");
    this.host.id = "lucy-lock-root";
    this.root = this.host.attachShadow({ mode: "open" });
    this.root.innerHTML = "<style>" + PANEL_CSS + "</style>" +
      '<section id="window" class="screen">' +
        '<aside class="sidebar">' +
          '<div class="brand">' + LOGO + '<div class="brand-copy"><b>Lucy Lock</b><small>Single-key security · v' + APP_VERSION + '</small></div></div>' +
          '<div class="sidebar-label">CONTROL CENTRE</div>' +
          '<nav class="tabs" aria-label="Lucy Lock sections">' +
            '<button class="tab active" data-page="home"><span class="tab-icon" aria-hidden="true">⌂</span><span class="tab-label">Overview</span></button>' +
            '<button class="tab" data-page="locks"><span class="tab-icon" aria-hidden="true">▣</span><span class="tab-label">Locks</span></button>' +
            '<button class="tab" data-page="key"><span class="tab-icon" aria-hidden="true">⚿</span><span class="tab-label">Keys &amp; handoffs</span></button>' +
            '<button class="tab" data-page="access"><span class="tab-icon" aria-hidden="true">◈</span><span class="tab-label">Access</span></button>' +
            '<button class="tab" data-page="log"><span class="tab-icon" aria-hidden="true">≡</span><span class="tab-label">Audit log</span></button>' +
          '</nav>' +
          '<div class="sidebar-footer"><span class="sidebar-footer-mark" aria-hidden="true">●</span><div><b>LOCK MANAGER</b><small>Wearer-side controls</small></div></div>' +
        '</aside>' +
        '<section class="workspace">' +
          '<header class="topbar"><div class="breadcrumb">Lucy Lock <span>/</span> <b id="page-name">Overview</b></div>' +
            '<div class="top-actions"><span class="version-tag">v' + APP_VERSION + '</span>' +
            '<button class="btn secondary exit-button" data-action="exit" type="button">× <span>Back to Extensions</span></button></div>' +
          '</header>' +
          '<main class="content" id="content"></main>' +
          '<footer class="workspace-footer">ONE KEYHOLDER · NO OWNER UNLOCK EXCEPTION · LOCAL CLIENT ENFORCEMENT</footer>' +
        '</section>' +
        '<div id="toast" class="toast hidden" role="status"></div>' +
      '</section>';
    document.body.appendChild(this.host);
    this.root.addEventListener("click", event => { void this.click(event); });
    this.root.addEventListener("submit", event => { void this.submit(event); });
    this.root.addEventListener("change", event => {
      const target = event.target;
      if (target instanceof HTMLSelectElement && target.id === "access-record") {
        this.selected = target.value;
        this.render();
      }
    });
    this.disconnects.push(this.integration.network.subscribe(() => this.render()));
    this.disconnects.push(this.integration.subscribeStatus(message => {
      this.toast(message);
      this.render();
    }));
    this.render();
  }

  /** Refresh content after data changes or a viewport resize. */
  refresh(): void {
    this.render();
  }

  /** Remove the full-screen screen and release screen-scoped subscriptions. */
  unmount(): void {
    for (const disconnect of this.disconnects.splice(0)) disconnect();
    if (this.toastTimer) window.clearTimeout(this.toastTimer);
    this.toastTimer = 0;
    this.host?.remove();
    this.host = null;
    this.root = null;
    this.openedFromExtensions = false;
  }

  /** Final teardown on pagehide. */
  dispose(): void {
    this.unmount();
    for (const disconnect of this.persistentDisconnects.splice(0)) disconnect();
  }

  private localLocks(): LocalRecord[] {
    return this.feature.listLocks().filter(record => record.status === "active" || record.status === "quarantined");
  }

  private remoteLocks(): PublicLockRecord[] {
    return this.integration.network.getRemoteLocks();
  }

  private findLocal(id: string): LocalRecord | null {
    return this.feature.getLock(id);
  }

  private findRemote(ref: string): PublicLockRecord | null {
    if (!ref.startsWith("remote:")) return null;
    const [, memberText, group] = ref.split(":");
    const wearer = Number(memberText);
    return Number.isSafeInteger(wearer) && group ? this.integration.network.getRemoteLock(wearer, group) : null;
  }

  private renderHeaderStatus(): void {
    const status = this.root?.querySelector<HTMLElement>("#integration-status");
    if (!status) return;
    const detail = this.integration.getLastStatus();
    status.title = detail || "Waiting for Bondage Club integration.";
    if (this.integration.isReady()) {
      status.textContent = "● LIVE GAME INTEGRATION ACTIVE";
      status.classList.add("ready");
    } else {
      status.textContent = detail ? `● ${detail}` : "● WAITING FOR BONDAGE CLUB INTEGRATION";
      status.classList.remove("ready");
    }
  }

  private render(): void {
    if (!this.root) return;
    this.renderHeaderStatus();
    for (const button of this.root.querySelectorAll<HTMLButtonElement>("[data-page]")) {
      button.classList.toggle("active", button.dataset.page === this.page);
    }
    const content = this.root.querySelector<HTMLElement>("#content");
    if (!content) return;

    const locks = this.localLocks();
    const remote = this.remoteLocks();
    const pendingRequests = this.integration.listPendingLockRequests();
    const selectedLocal = this.selected.startsWith("local:") ? this.findLocal(this.selected.slice(6)) : null;
    const selectedRemote = this.findRemote(this.selected);
    const me = this.adapter.playerMemberNumber();

    if (this.page === "home") {
      const runtime = this.runtime.status();
      const active = locks.filter(record => record.status === "active").length;
      const failedServices = runtime.filter(item => item.status === "failed");
      const startupDetail = this.integration.getLastStatus()
        || failedServices.map(item => `${item.name}: ${item.error ?? "unknown error"}`).join("; ");
      content.innerHTML = `
        <h2 class="title">Your lock framework</h2>
        <p class="muted">A live Bondage Club lock with an explicit sole keyholder, wearer-side inventory verification, room messaging and bounded repair handling.</p>
        <div class="cards">
          <div class="metric"><b>${active}</b><small>Active locks on you</small></div>
          <div class="metric"><b>${remote.length}</b><small>Locks in this room</small></div>
          <div class="metric"><b>${runtime.filter(item => item.status === "running").length}/${runtime.length}</b><small>Runtime services</small></div>
          <div class="metric"><b>${this.feature.getState().audit.length}</b><small>Audit events</small></div>
        </div>
        <div class="notice ${this.integration.isReady() ? "success" : "warn"}">
          <b>${this.integration.isReady() ? "Game hooks are active." : failedServices.length ? "Integration startup failed." : "Integration is not ready."}</b>
          ${this.integration.isReady()
            ? "Inventory unlock/removal paths, appearance bundles, item persistence and hidden room packets are connected."
            : esc(startupDetail || "Waiting for Bondage Club's player data and required APIs.")}
        </div>
        <div class="section"><h3>Current player</h3>
          <div class="row"><span class="muted">Member number</span><span>${member(me)}</span></div>
          <div class="row"><span class="muted">Room</span><span>${this.adapter.isInRoom() ? "Connected" : "Not in room"}</span></div>
          <div class="row"><span class="muted">ExtensionSettings</span><span>${this.adapter.hasExtensionSettingsBridge() ? "Connected" : "Unavailable"}</span></div>
          <div class="row"><span class="muted">Current owner</span><span>${member(this.adapter.ownerMemberNumber())}</span></div>
        </div>
        <div class="notice">The wearer and BC owner receive no automatic unlock key. Managers can manage access but cannot unlock or transfer the sole key.</div>
        <p class="muted">Client-side protections can detect and repair many changes while the wearer's Lucy Lock script is running. They are not server-authoritative and cannot prevent a determined user from changing their own browser.</p>`;
    } else if (this.page === "locks") {
      const available = this.adapter.listEquippedSlots().filter(slot => !slot.locked);
      content.innerHTML = `
        <h2 class="title">Apply a Lucy Lock</h2>
        <p class="muted">Choose an item currently worn by you and the one member who will hold its key. You can also approve an application request from someone in the room.</p>
        <div class="section">
          <h3>Incoming application requests</h3>
          <p class="muted">Approving a request applies the lock on your client and gives the requester the single key. Nothing is applied before you approve.</p>
          ${pendingRequests.map(request => `<div class="item">
            <div class="row"><b>${esc(request.itemName)}</b><span class="pill warning">Awaiting approval</span></div>
            <div class="row"><span class="muted">Requested by</span><span>${esc(request.requesterName)} · ${member(request.requesterMemberNumber)}</span></div>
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
              ${available.map(slot => `<option value="${esc(slot.group)}" ${this.requestedGroup === slot.group ? "selected" : ""}>${esc(slot.itemName)} · ${esc(slot.group)}</option>`).join("")}
            </select>
          </div>
          <div class="field full"><label>Sole keyholder member number</label><input name="holder" type="number" min="1" step="1" placeholder="Member number" required></div>
          <div class="field full"><button class="btn" type="submit" ${this.integration.isReady() && available.length ? "" : "disabled"}>Apply and verify Lucy Lock</button></div>
        </form>
        ${available.length ? "" : `<div class="empty">No unlocked worn item slots are available. Equip an item first, or unlock the item using its existing lock.</div>`}
        <div class="section"><h3>Your locks</h3>
          ${locks.map(record => `<div class="item">
            <div class="row"><b>${esc(record.itemName)}</b><span class="pill ${record.status === "quarantined" ? "warning" : ""}">${esc(statusLabel(record.status))}</span></div>
            <div class="row"><span class="muted">Slot</span><span>${esc(record.itemGroup)}</span></div>
            <div class="row"><span class="muted">Sole keyholder</span><span>${member(record.soleKeyholder)}</span></div>
            <div class="row"><span class="muted">BC owner</span><span>${member(record.ownerMemberNumber)} · no unlock key</span></div>
            <button class="btn secondary" data-action="select-local" data-id="${esc(record.id)}">Manage access</button>
          </div>`).join("") || `<div class="empty">You do not currently have any Lucy Locks.</div>`}
        </div>
        ${selectedLocal ? `<div class="notice">Selected: ${esc(selectedLocal.itemName)} · ${esc(selectedLocal.itemGroup)}. The only person who can unlock it is ${member(selectedLocal.soleKeyholder)}. The wearer cannot use their own key.</div>` : ""}`;
    } else if (this.page === "key") {
      const holderLocks = remote.filter(record => me === record.soleKeyholder && me !== record.ownerMemberNumber && me !== record.wearerMemberNumber);
      const invitations = remote.filter(record => record.pendingHandoff?.toMemberNumber === me && me !== record.ownerMemberNumber);
      const pendingOutgoing = remote.filter(record => record.pendingHandoff?.fromMemberNumber === me && record.soleKeyholder === me);
      content.innerHTML = `
        <h2 class="title">Your keys and handoffs</h2>
        <p class="muted">A handoff is only completed when the invited member accepts. The current holder remains the only keyholder until then.</p>
        <div class="section"><h3>Locks you hold a key to</h3>
          ${holderLocks.map(record => this.renderRemoteKeyCard(record, me, "holder")).join("") || `<div class="empty">No active Lucy Lock keys are assigned to you in this room.</div>`}
        </div>
        <div class="section"><h3>Handoff invitations to you</h3>
          ${invitations.map(record => this.renderRemoteKeyCard(record, me, "invitee")).join("") || `<div class="empty">No pending handoff invitations.</div>`}
        </div>
        <div class="section"><h3>Your outgoing handoffs</h3>
          ${pendingOutgoing.map(record => this.renderRemoteKeyCard(record, me, "sender")).join("") || `<div class="empty">You have not offered any pending handoffs.</div>`}
        </div>
        <div class="section"><h3>Locks on you</h3>
          ${locks.map(record => `<div class="item"><b>${esc(record.itemName)}</b><div class="row"><span class="muted">Keyholder</span><span>${member(record.soleKeyholder)}</span></div><div class="muted">You cannot unlock this lock from the wearer account.</div></div>`).join("") || `<div class="empty">No Lucy Locks are currently registered on you.</div>`}
        </div>`;
    } else if (this.page === "access") {
      const candidates = [
        ...locks.map(record => ({ ref: `local:${record.id}`, label: `${record.itemName} · on you`, record, remote: false })),
        ...remote.map(record => ({ ref: `remote:${record.wearerMemberNumber}:${record.itemGroup}`, label: `${record.itemName} · wearer ${record.wearerMemberNumber}`, record, remote: true }))
      ];
      const selected = candidates.find(item => item.ref === this.selected) ?? candidates[0] ?? null;
      const record = selected?.record ?? null;
      content.innerHTML = `
        <h2 class="title">Permission management</h2>
        <p class="muted">Managers can inspect and change access settings. A manager never receives the sole key and cannot unlock or hand it off.</p>
        ${candidates.length ? `<div class="field"><label>Lock record</label><select id="access-record">${candidates.map(item => `<option value="${esc(item.ref)}" ${item.ref === selected?.ref ? "selected" : ""}>${esc(item.label)}</option>`).join("")}</select></div>` : `<div class="empty">No local or room lock records are available.</div>`}
        ${record && selected ? `
          <div class="section"><div class="row"><span class="muted">Sole keyholder</span><span>${member(record.soleKeyholder)}</span></div>
            <div class="row"><span class="muted">BC owner</span><span>${member(record.ownerMemberNumber)} · cannot unlock</span></div>
            <div class="row"><span class="muted">Wearer</span><span>${member(record.wearerMemberNumber)}</span></div>
          </div>
          <div class="section"><h3>Managers</h3>
            ${record.managers.map(id => `<div class="row"><span>${member(id)}</span><button class="btn secondary" data-action="remove-manager" data-ref="${esc(selected.ref)}" data-id="${id}">Remove</button></div>`).join("") || `<p class="muted">No managers assigned.</p>`}
            <form class="section" data-form="manager" data-ref="${esc(selected.ref)}">
              <div class="field"><label>Add manager member number</label><input name="manager" type="number" min="1" step="1" required></div>
              <button class="btn secondary" type="submit">Grant management</button>
            </form>
          </div>
        ` : ""}`;
    } else {
      const events = [...this.feature.getState().audit].reverse();
      void this.feature.auditIsValid().then(valid => {
        const element = this.root?.querySelector<HTMLElement>("#audit-valid");
        if (element) element.textContent = valid ? "Valid" : "Invalid / edited";
      });
      content.innerHTML = `
        <h2 class="title">Audit history</h2>
        <p class="muted">Hash-linked SHA-256 events make edits visible. This is tamper-evident, not a server-side trust anchor.</p>
        <div class="row"><span class="muted">Chain status</span><span id="audit-valid">Checking…</span></div>
        ${events.slice(0, 60).map(event => `<div class="event"><b>${esc(event.kind.replaceAll("_", " "))}</b>
          <div class="muted">${new Date(event.at).toLocaleString()} · actor ${member(event.actor)} · ${esc(event.detail)}</div>
          <div class="muted">${esc(event.hash.slice(0, 18))}…</div>
        </div>`).join("") || `<div class="empty">No audit events have been recorded.</div>`}`;
    }
  }

  private renderRemoteKeyCard(record: PublicLockRecord, me: number | null, kind: "holder" | "invitee" | "sender"): string {
    const pending = record.pendingHandoff;
    const expired = !!pending && Date.now() > pending.expiresAt;
    return `<div class="item">
      <div class="row"><b>${esc(record.itemName)}</b><span class="pill">${esc(record.status)}</span></div>
      <div class="row"><span class="muted">Wearer</span><span>${member(record.wearerMemberNumber)}</span></div>
      <div class="row"><span class="muted">Sole keyholder</span><span>${member(record.soleKeyholder)}</span></div>
      <div class="row"><span class="muted">Owner</span><span>${member(record.ownerMemberNumber)} · no unlock key</span></div>
      ${kind === "holder" ? `
        <button class="btn" data-action="unlock" data-wearer="${record.wearerMemberNumber}" data-group="${esc(record.itemGroup)}">Request unlock</button>
        ${pending ? `<div class="notice">Handoff pending to ${member(pending.toMemberNumber)}${expired ? " · expired" : ` · expires ${new Date(pending.expiresAt).toLocaleString()}`}<button class="btn secondary" data-action="cancel-handoff" data-wearer="${record.wearerMemberNumber}" data-group="${esc(record.itemGroup)}">Cancel offer</button></div>` : `
          <form class="form handoff-form" data-form="handoff" data-wearer="${record.wearerMemberNumber}" data-group="${esc(record.itemGroup)}">
            <div class="field"><label>New keyholder #</label><input name="target" type="number" min="1" step="1" required></div>
            <button class="btn" type="submit">Offer key handoff</button>
          </form>`}
      ` : kind === "invitee" ? `
        <div class="notice">${expired ? "This invitation has expired." : `You have been invited to become the sole keyholder. Expires ${new Date(pending!.expiresAt).toLocaleString()}.`}
          <button class="btn" data-action="accept-handoff" data-wearer="${record.wearerMemberNumber}" data-group="${esc(record.itemGroup)}" ${expired ? "disabled" : ""}>Accept invitation</button>
        </div>
      ` : `<div class="notice">${expired ? "This invitation has expired." : `Waiting for ${member(pending!.toMemberNumber)} to accept.`}</div>`}
    </div>`;
  }

  private async submit(event: Event): Promise<void> {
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

  private async click(event: Event): Promise<void> {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const windowElement = this.root?.querySelector("#window");
    if (windowElement?.classList.contains("min") && target.closest("#drag") && !target.closest("button")) {
      windowElement.classList.remove("min");
      return;
    }
    const navigation = target.closest<HTMLElement>("[data-page]");
    if (navigation?.dataset.page) {
      this.page = navigation.dataset.page as Page;
      this.render();
      return;
    }
    const button = target.closest<HTMLElement>("[data-action]");
    if (!button) return;
    const action = button.dataset.action;
    if (action === "min") { this.root?.querySelector("#window")?.classList.toggle("min"); return; }
    if (action === "hide") {
      this.unmount();
      return;
    }

    try {
      if (action === "select-local") {
        this.selected = `local:${button.dataset.id ?? ""}`;
        this.page = "access";
      } else if (action === "accept-lock-request") {
        const record = await this.integration.acceptLockRequest(String(button.dataset.id ?? ""));
        this.selected = `local:${record.id}`;
        this.page = "locks";
        this.toast(`Approved. Member #${record.soleKeyholder} is now the sole keyholder.`);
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
        const sent = action === "accept-handoff"
          ? this.integration.network.acceptHandoff(record)
          : this.integration.network.cancelHandoff(record);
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
        this.toast(`Manager ${member(manager)} removed.`);
      }
    } catch (error) {
      this.toast(error instanceof Error ? error.message : String(error));
    }
    this.render();
  }

  private toast(message: string): void {
    const element = this.root?.querySelector<HTMLElement>("#toast");
    if (!element) return;
    element.textContent = message;
    element.classList.remove("hidden");
    window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => element.classList.add("hidden"), 5000);
  }

  private drag(): void {
    const header = this.root?.querySelector<HTMLElement>("#drag");
    const panel = this.root?.querySelector<HTMLElement>("#window");
    if (!header || !panel) return;
    let start: { x: number; y: number; left: number; top: number } | null = null;
    header.addEventListener("pointerdown", event => {
      if ((event.target as Element).closest("button")) return;
      const rect = panel.getBoundingClientRect();
      start = { x: event.clientX, y: event.clientY, left: rect.left, top: rect.top };
      header.setPointerCapture(event.pointerId);
    });
    header.addEventListener("pointermove", event => {
      if (!start) return;
      panel.style.left = `${Math.max(0, Math.min(innerWidth - 60, start.left + event.clientX - start.x))}px`;
      panel.style.top = `${Math.max(0, Math.min(innerHeight - 60, start.top + event.clientY - start.y))}px`;
      panel.style.right = "auto";
      panel.style.bottom = "auto";
    });
    header.addEventListener("pointerup", () => { start = null; });
    header.addEventListener("pointercancel", () => { start = null; });
  }
}
