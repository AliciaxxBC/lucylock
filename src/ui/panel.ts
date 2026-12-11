import { APP_VERSION } from "../config.js";
import type { PadlockFeature } from "../features/padlock/index.js";
import type { RuntimeManager } from "../runtime/RuntimeManager.js";
import type { BondageClubAdapter } from "../platform/BondageClubAdapter.js";
import { PANEL_CSS } from "./styles.js";

const LOGO = `<svg class="logo" viewBox="0 0 64 64" aria-label="Lucy Lock"><path d="M18 28v-8a14 14 0 0 1 28 0v8" fill="none" stroke="#ffc4df" stroke-width="6" stroke-linecap="round"/><rect x="9" y="27" width="46" height="33" rx="8" fill="#d45496"/><path d="M32 37c-5-7-13 1-7 7l7 7 7-7c6-6-2-14-7-7Z" fill="#672044"/></svg>`;
type Page = "home" | "locks" | "key" | "access" | "log";
const esc = (v: unknown) => String(v ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]!);
const member = (v: number | null | undefined) => v == null ? "Not set" : `#${v}`;

export class LucyLockPanel {
  private host: HTMLDivElement | null = null;
  private root: ShadowRoot | null = null;
  private page: Page = "home";
  private selected = "";
  private toastTimer = 0;

  constructor(private readonly feature: PadlockFeature, private readonly runtime: RuntimeManager, private readonly adapter: BondageClubAdapter) {}

  mount(): void {
    if (this.host || !document.body) return;
    this.host = document.createElement("div");
    this.host.id = "lucy-lock-root";
    this.root = this.host.attachShadow({ mode: "open" });
    this.root.innerHTML = `<style>${PANEL_CSS}</style><section id="window"><header id="drag">${LOGO}<div class="brand"><b>Lucy's Lock</b><small>Pink security framework · v${APP_VERSION}</small></div><div class="actions-head"><button class="icon" data-action="min">−</button><button class="icon" data-action="hide">×</button></div></header><div class="body"><div class="status">● FOUNDATION MODE · GAME HOOKS NOT CONNECTED</div><nav class="tabs"><button class="tab active" data-page="home">Home</button><button class="tab" data-page="locks">Locks</button><button class="tab" data-page="key">Key</button><button class="tab" data-page="access">Access</button><button class="tab" data-page="log">Log</button></nav><main class="content" id="content"></main><div class="footer">LOCAL CLIENT ONLY · NO OWNER UNLOCK EXCEPTION</div></div><div id="toast" class="toast hidden"></div></section>`;
    document.body.appendChild(this.host);
    this.root.addEventListener("click", e => { void this.click(e); });
    this.root.addEventListener("submit", e => { void this.submit(e); });
    this.drag();
    this.render();
  }

  private render(): void {
    if (!this.root) return;
    for (const b of this.root.querySelectorAll<HTMLButtonElement>("[data-page]")) b.classList.toggle("active", b.dataset.page === this.page);
    const content = this.root.querySelector<HTMLElement>("#content");
    if (!content) return;
    const locks = this.feature.listLocks();
    const selected = this.feature.getLock(this.selected) ?? null;
    const me = this.adapter.playerMemberNumber();
    if (this.page === "home") {
      const runtime = this.runtime.status();
      content.innerHTML = `<h2 class="title">Your lock framework</h2><p class="muted">A modular foundation: isolated permission rules, a single-key registry, accepted handoffs, persistence, audit history and a bounded watchdog.</p><div class="cards"><div class="metric"><b>${locks.filter(x=>x.status==="active").length}</b><small>Active model records</small></div><div class="metric"><b>${locks.filter(x=>x.status==="draft").length}</b><small>Drafts</small></div><div class="metric"><b>${runtime.filter(x=>x.status==="running").length}/${runtime.length}</b><small>Runtime services</small></div><div class="metric"><b>${this.feature.getState().audit.length}</b><small>Audit events</small></div></div><div class="notice warn"><b>Not a live game lock yet.</b> This shell does not currently equip an inventory lock, intercept removal hooks or send handoff packets to other players. Those integrations are the next phase.</div><div class="section"><h3>Detected player</h3><div class="row"><span class="muted">Member</span><span>${member(me)}</span></div><div class="row"><span class="muted">Room</span><span>${this.adapter.isInRoom() ? "Connected" : "Not in room"}</span></div><div class="row"><span class="muted">BC extension storage</span><span>${this.adapter.hasExtensionSettingsBridge() ? "Detected" : "Unavailable"}</span></div></div><div class="notice">One named keyholder only. Managers cannot unlock. The BC owner is denied unlock even if a stale record attempts to assign them.</div>`;
    } else if (this.page === "locks") {
      content.innerHTML = `<h2 class="title">Lock registry</h2><p class="muted">Create local draft blueprints. Inventory integration is deliberately not enabled yet.</p><div class="section"><h3>New draft blueprint</h3><form class="form" data-form="create"><div class="field"><label>Wearer member #</label><input name="wearer" type="number" min="1" required></div><div class="field"><label>BC owner #</label><input name="owner" type="number" min="1"></div><div class="field"><label>Single keyholder #</label><input name="holder" type="number" min="1" required></div><div class="field"><label>Item group</label><input name="group" value="ItemTorso" required></div><div class="field full"><label>Item asset name</label><input name="item" placeholder="e.g. HarnessPanties" required></div><div class="field full"><button class="btn" type="submit">Save draft blueprint</button></div></form></div><div class="section"><h3>Records</h3>${locks.map(x=>`<div class="item"><div class="row"><b>${esc(x.itemName)}</b><span class="pill">${esc(x.status)}</span></div><div class="row"><span class="muted">Slot</span><span>${esc(x.itemGroup)}</span></div><div class="row"><span class="muted">Keyholder</span><span>${member(x.soleKeyholder)}</span></div><div class="row"><span class="muted">Owner</span><span>${member(x.ownerMemberNumber)} · denied unlock</span></div><button class="btn secondary" data-action="select" data-id="${esc(x.id)}">Manage</button></div>`).join("") || `<div class="empty">No records created.</div>`}</div>${selected ? `<div class="section"><h3>Selected: ${esc(selected.itemName)}</h3><button class="btn secondary" data-action="activate">Activate model record</button><button class="btn danger" data-action="release">Release model record</button></div>` : ""}`;
    } else if (this.page === "key") {
      content.innerHTML = `<h2 class="title">Single keyholder</h2><p class="muted">The current holder invites one new holder. The transfer happens only after the invitee accepts.</p>${locks.length ? `<div class="field"><label>Lock record</label><select id="selected">${locks.map(x=>`<option value="${esc(x.id)}" ${x.id===this.selected?"selected":""}>${esc(x.itemGroup)} · ${esc(x.itemName)}</option>`).join("")}</select></div>` : `<div class="empty">Create a draft record first.</div>`}${selected ? `<div class="row"><span class="muted">Current keyholder</span><span>${member(selected.soleKeyholder)}</span></div><form class="section" data-form="handoff"><div class="field"><label>Invite member #</label><input name="target" type="number" min="1" required></div><button class="btn" type="submit">Offer handoff</button></form>${selected.pendingHandoff ? `<div class="notice">Pending: ${member(selected.pendingHandoff.fromMemberNumber)} → ${member(selected.pendingHandoff.toMemberNumber)}<br>Expires ${new Date(selected.pendingHandoff.expiresAt).toLocaleString()}<br><button class="btn" data-action="accept" ${me===selected.pendingHandoff.toMemberNumber?"":"disabled"}>Accept</button><button class="btn secondary" data-action="cancel" ${me===selected.pendingHandoff.fromMemberNumber?"":"disabled"}>Cancel</button></div>` : `<p class="muted">No invitation pending.</p>`}` : ""}<div class="notice warn">The owner cannot be assigned as keyholder and receives no fallback key.</div>`;
    } else if (this.page === "access") {
      const lock = selected ?? locks[0] ?? null;
      content.innerHTML = `<h2 class="title">Permission management</h2><p class="muted">Explicit managers can manage settings/recovery but never unlock or hand off the sole key.</p>${lock ? `<div class="row"><span class="muted">Keyholder</span><span>${member(lock.soleKeyholder)}</span></div><div class="row"><span class="muted">BC owner</span><span>${member(lock.ownerMemberNumber)} · denied unlock</span></div><div class="section"><h3>Managers</h3>${lock.managers.map(id=>`<div class="row"><span>${member(id)}</span><button class="btn secondary" data-action="remove-manager" data-id="${id}">Remove</button></div>`).join("") || `<p class="muted">No managers assigned.</p>`}<form data-form="manager"><div class="field"><label>Add manager member #</label><input name="manager" type="number" min="1" required></div><button class="btn secondary" type="submit">Grant management</button></form></div>` : `<div class="empty">No lock record selected.</div>`}`;
    } else {
      const events = [...this.feature.getState().audit].reverse();
      void this.feature.auditIsValid().then(valid=>{const el=this.root?.querySelector<HTMLElement>("#audit-valid");if(el)el.textContent=valid?"Valid":"Invalid / modified";});
      content.innerHTML = `<h2 class="title">Audit history</h2><p class="muted">Hash-linked SHA-256 events expose edits to the recorded history. Client-side hashes are not a server trust anchor.</p><div class="row"><span class="muted">Chain status</span><span id="audit-valid">Checking…</span></div>${events.slice(0,60).map(x=>`<div class="event"><b>${esc(x.kind.replaceAll("_"," "))}</b><div class="muted">${new Date(x.at).toLocaleString()} · actor ${member(x.actor)} · ${esc(x.detail)}</div><div class="muted">${esc(x.hash.slice(0,18))}…</div></div>`).join("") || `<div class="empty">No audit events.</div>`}`;
    }
  }

  private async submit(event: Event): Promise<void> {
    const form = event.target;
    if (!(form instanceof HTMLFormElement)) return;
    event.preventDefault();
    const data = new FormData(form);
    try {
      if (form.dataset.form === "create") {
        const owner = String(data.get("owner") ?? "").trim();
        const record = await this.feature.createDraft({wearerMemberNumber:Number(data.get("wearer")),ownerMemberNumber:owner?Number(owner):null,soleKeyholder:Number(data.get("holder")),appliedBy:this.adapter.playerMemberNumber()??Number(data.get("holder")),itemGroup:String(data.get("group")),itemName:String(data.get("item"))});
        this.selected = record.id; this.page = "locks"; this.toast("Draft blueprint saved.");
      } else if (form.dataset.form === "handoff") {
        const actor = this.adapter.playerMemberNumber(); if (!actor) throw new Error("Bondage Club member number not detected.");
        await this.feature.proposeHandoff(this.selected,actor,Number(data.get("target"))); this.toast("Handoff offer recorded in the local model.");
      } else if (form.dataset.form === "manager") {
        const actor = this.adapter.playerMemberNumber(); if (!actor) throw new Error("Bondage Club member number not detected.");
        const id = this.selected || this.feature.listLocks()[0]?.id || "";
        await this.feature.setManager(id,actor,Number(data.get("manager")),true); this.toast("Manager access updated.");
      }
    } catch (error) { this.toast(error instanceof Error?error.message:String(error)); }
    this.render();
  }

  private async click(event: Event): Promise<void> {
    const target = event.target; if (!(target instanceof Element)) return;
    const nav = target.closest<HTMLElement>("[data-page]"); if (nav?.dataset.page) { this.page=nav.dataset.page as Page; this.render(); return; }
    const button = target.closest<HTMLElement>("[data-action]"); if (!button) return;
    const action = button.dataset.action;
    if (action === "min") { this.root?.querySelector("#window")?.classList.toggle("min"); return; }
    if (action === "hide") { this.host?.remove(); this.host=null; this.root=null; return; }
    const actor = this.adapter.playerMemberNumber();
    try {
      if (action === "select") { this.selected=button.dataset.id??""; this.page="locks"; }
      else if (action === "activate") { if(!actor)throw new Error("Player identity not detected."); await this.feature.activate(this.selected,actor); this.toast("Model record activated; no game item changed."); }
      else if (action === "release") { if(!actor)throw new Error("Player identity not detected."); await this.feature.release(this.selected,actor); this.toast("Model record released."); }
      else if (action === "accept") { if(!actor)throw new Error("Player identity not detected."); const h=this.feature.getLock(this.selected)?.pendingHandoff; if(!h)throw new Error("No handoff pending."); await this.feature.acceptHandoff(this.selected,actor,h.id); this.toast("Key transfer accepted."); }
      else if (action === "cancel") { if(!actor)throw new Error("Player identity not detected."); await this.feature.cancelHandoff(this.selected,actor); this.toast("Handoff cancelled."); }
      else if (action === "remove-manager") { if(!actor)throw new Error("Player identity not detected."); const id=this.selected||this.feature.listLocks()[0]?.id||""; await this.feature.setManager(id,actor,Number(button.dataset.id),false); this.toast("Manager removed."); }
    } catch(error) { this.toast(error instanceof Error?error.message:String(error)); }
    this.render();
  }

  private toast(message: string): void {
    const el=this.root?.querySelector<HTMLElement>("#toast"); if(!el)return; el.textContent=message; el.classList.remove("hidden"); window.clearTimeout(this.toastTimer); this.toastTimer=window.setTimeout(()=>el.classList.add("hidden"),4500);
  }

  private drag(): void {
    const header=this.root?.querySelector<HTMLElement>("#drag"); const panel=this.root?.querySelector<HTMLElement>("#window"); if(!header||!panel)return;
    let start:{x:number;y:number;left:number;top:number}|null=null;
    header.addEventListener("pointerdown",e=>{if((e.target as Element).closest("button"))return;const r=panel.getBoundingClientRect();start={x:e.clientX,y:e.clientY,left:r.left,top:r.top};header.setPointerCapture(e.pointerId);});
    header.addEventListener("pointermove",e=>{if(!start)return;panel.style.left=`${Math.max(0,Math.min(innerWidth-60,start.left+e.clientX-start.x))}px`;panel.style.top=`${Math.max(0,Math.min(innerHeight-60,start.top+e.clientY-start.y))}px`;panel.style.right="auto";panel.style.bottom="auto";});
    header.addEventListener("pointerup",()=>{start=null;}); header.addEventListener("pointercancel",()=>{start=null;});
  }
}
