export type StartupNoticeState = "loading" | "starting" | "working" | "warning" | "error";

let noticeHost: HTMLDivElement | null = null;
let dismissedState: StartupNoticeState | null = null;

/** A dismissible confirmation showing the real Bondage Club startup state. */
export function showStartupNotice(
  state: StartupNoticeState,
  message: string,
  openPanel?: () => void
): void {
  if (dismissedState === state) return;
  if (!document.body) {
    document.addEventListener("DOMContentLoaded", () => showStartupNotice(state, message, openPanel), { once: true });
    return;
  }

  if (!noticeHost) {
    noticeHost = document.createElement("div");
    noticeHost.id = "lucy-lock-startup-notice";
    const root = noticeHost.attachShadow({ mode: "open" });
    root.innerHTML =
      '<style>' +
      ':host{all:initial;position:fixed;inset:0;z-index:2147483647;pointer-events:none}' +
      '*{box-sizing:border-box}' +
      '.card{position:fixed;top:18px;right:18px;width:350px;max-width:calc(100vw - 32px);padding:15px 16px;border:1px solid #a84279;border-radius:14px;background:linear-gradient(145deg,#2a1726,#120d17 75%);box-shadow:0 12px 42px #000b;color:#fcecf5;font:13px/1.45 Inter,Segoe UI,Arial,sans-serif;pointer-events:auto}' +
      '.head{display:flex;align-items:center;gap:10px;margin-bottom:8px}' +
      '.mark{display:grid;place-items:center;flex:none;width:32px;height:32px;border:1px solid #c86a9d;border-radius:10px;background:#572b46;color:#ffe4f2;font-weight:900;letter-spacing:-1px}' +
      '.title{color:#ffe1ef;font-size:14px;font-weight:800}' +
      '.message{margin:0 0 12px;color:#d9bdcd;overflow-wrap:anywhere}' +
      '.actions{display:flex;justify-content:flex-end;gap:7px}' +
      'button{border:1px solid #9c4e79;border-radius:8px;padding:7px 12px;background:#552742;color:#ffe6f3;font:700 12px Inter,Segoe UI,Arial,sans-serif;cursor:pointer}' +
      'button.secondary{background:transparent;border-color:#654458;color:#d7baca}' +
      '.working .mark{background:#24402e;border-color:#6e9a7a;color:#d5f3dc}' +
      '.warning .mark{background:#49351e;border-color:#a17a43;color:#ffe0b0}' +
      '.error .mark{background:#512432;border-color:#b65d75;color:#ffdce4}' +
      '</style>' +
      '<section class="card" role="status" aria-live="polite">' +
      '<div class="head"><div class="mark">LL</div><div class="title" id="title"></div></div>' +
      '<p class="message" id="message"></p>' +
      '<div class="actions"><button type="button" class="secondary" id="open" hidden>Open Lucy Lock</button>' +
      '<button type="button" id="close">Close</button></div></section>';
    document.body.appendChild(noticeHost);
  }

  const root = noticeHost.shadowRoot;
  const card = root?.querySelector<HTMLElement>(".card");
  const title = root?.querySelector<HTMLElement>("#title");
  const content = root?.querySelector<HTMLElement>("#message");
  const close = root?.querySelector<HTMLButtonElement>("#close");
  const open = root?.querySelector<HTMLButtonElement>("#open");
  if (!root || !card || !title || !content || !close || !open) return;

  card.className = "card " + state;
  title.textContent = state === "working" ? "Lucy Lock is working"
    : state === "error" ? "Lucy Lock could not start"
      : state === "warning" ? "Lucy Lock needs attention"
        : state === "starting" ? "Lucy Lock is starting" : "Lucy Lock is loading";
  content.textContent = message;
  open.hidden = typeof openPanel !== "function";

  close.onclick = () => {
    dismissedState = state;
    noticeHost?.remove();
    noticeHost = null;
  };
  open.onclick = () => {
    dismissedState = state;
    noticeHost?.remove();
    noticeHost = null;
    openPanel?.();
  };
}
