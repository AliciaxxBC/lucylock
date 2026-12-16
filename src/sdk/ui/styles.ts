/** No backdrop-filter over BC's canvas (repaints every frame); real blur only on modal and toasts. */

const STYLE_ID = "ll-sdk-styles";

const CSS = `
:root {
    --ll-ui-font: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI Variable Text", "Segoe UI", system-ui, "Helvetica Neue", Arial, sans-serif;
    --ll-display-font: "Palatino Linotype", "Book Antiqua", Palatino, "Cormorant Garamond", Georgia, serif;
    --ll-sidebar: #d7e4f6;
    --ll-card: #e7f0fc;
    --ll-card-2: #d9e7f8;
    --ll-fill: rgba(53, 121, 214, 0.12);
    --ll-fill-2: rgba(53, 121, 214, 0.07);
    --ll-field: #f0f6ff;
    --ll-line: rgba(50, 93, 150, 0.2);
    --ll-line-strong: rgba(53, 121, 214, 0.5);
    --ll-hairline: #9bb8dc;
    --ll-text: #102238;
    --ll-muted: rgba(16, 34, 56, 0.84);
    --ll-dim: rgba(16, 34, 56, 0.62);
    --ll-accent: #2459a6;
    --ll-accent-2: #1d4686;
    --ll-accent-fill: #3578c9;
    --ll-accent-hover: #2a65ad;
    --ll-accent-ink: #ffffff;
    --ll-accent-soft: rgba(53, 121, 214, 0.14);
    --ll-frame: #6f96c9;
    --ll-ok: #2e8b45;
    --ll-info: #2f6fd6;
    --ll-info-text: #1f55b0;
    --ll-warn: #c77700;
    --ll-danger: #c8402f;
    --ll-danger-text: #9a1d16;
    --ll-ease: cubic-bezier(0.32, 0.72, 0, 1);
}
.ll-el {
    box-sizing: border-box; font-family: var(--ll-ui-font); color: var(--ll-text); z-index: 10;
    -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale;
}
.ll-el *, .ll-el *::before, .ll-el *::after { box-sizing: border-box; }
.ll-el svg { flex-shrink: 0; }
.ll-icon { width: 1em; height: 1em; overflow: visible; }
.ll-el[hidden], .ll-el [hidden] { display: none !important; }
.ll-el ::-webkit-scrollbar { width: 0.45em; height: 0.45em; }
.ll-el ::-webkit-scrollbar-thumb { background: rgba(53, 121, 214, 0.35); border-radius: 1em; }
.ll-el ::-webkit-scrollbar-track { background: transparent; }
.ll-el :focus-visible { outline: 0.15em solid var(--ll-accent); outline-offset: 0.12em; }
.ll-el .ll-input:focus-visible, .ll-input:focus-visible { outline: none; }

.ll-shell { display: flex; flex-direction: column; padding: 1em 1.3em 1.1em; line-height: 1.38; position: relative; }
.ll-shell::before, .ll-shell::after {
    content: ""; position: absolute; pointer-events: none; z-index: 30; --len: 4.2em;
    background:
        linear-gradient(var(--ll-frame), var(--ll-frame)) left top / var(--len) 1.5px,
        linear-gradient(var(--ll-frame), var(--ll-frame)) left top / 1.5px var(--len),
        linear-gradient(var(--ll-frame), var(--ll-frame)) right top / var(--len) 1.5px,
        linear-gradient(var(--ll-frame), var(--ll-frame)) right top / 1.5px var(--len),
        linear-gradient(var(--ll-frame), var(--ll-frame)) left bottom / var(--len) 1.5px,
        linear-gradient(var(--ll-frame), var(--ll-frame)) left bottom / 1.5px var(--len),
        linear-gradient(var(--ll-frame), var(--ll-frame)) right bottom / var(--len) 1.5px,
        linear-gradient(var(--ll-frame), var(--ll-frame)) right bottom / 1.5px var(--len);
    background-repeat: no-repeat;
}
.ll-shell::before { inset: 0.45em; }
.ll-shell::after { inset: 0.8em; --len: 2.7em; opacity: 0.55; }
.ll-shell__header { display: flex; align-items: center; justify-content: space-between; gap: 1em; padding: 0 0.3em; }
.ll-shell--nav { padding: 0; position: relative; }
/* Above the page's .ll-el widgets (z-index 10). */
.ll-shell--nav .ll-shell__header { position: absolute; top: 0.9em; right: 1.1em; z-index: 20; padding: 0; }
.ll-shell--nav .ll-shell__body { margin-top: 0; }
.ll-brand { display: flex; align-items: center; gap: 0.85em; min-width: 0; }
.ll-brand__texts { min-width: 0; }
.ll-brand__mark { width: 2.4em; height: 2.4em; object-fit: contain; flex-shrink: 0; }
.ll-brand { gap: 0.6em; }
.ll-brand__title {
    margin: 0; font-family: var(--ll-display-font); font-size: 1.22em; font-weight: 600; letter-spacing: 0.01em; line-height: 1.2;
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    color: var(--ll-accent);
}
.ll-brand__subtitle { margin: 0.05em 0 0; font-size: 0.8em; color: var(--ll-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ll-shell__body { flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 1em; margin-top: 0.9em; }
.ll-shell__body--nav { display: grid; grid-template-columns: 15em minmax(0, 1fr); gap: 0; }
.ll-sidebar {
    display: flex; flex-direction: column; gap: 1.3em; min-height: 0; padding: 1em 0.75em;
    background: var(--ll-sidebar); border-right: 1px solid var(--ll-hairline);
}
.ll-sidebar .ll-brand { padding: 0 0.5em; }
/* Narrow sidebar: wrap long names instead of cutting them. */
.ll-sidebar .ll-brand__title { white-space: normal; overflow-wrap: anywhere; line-height: 1.1; }
.ll-sidebar .ll-brand__mark { width: 2.8em; height: 2.8em; }

.ll-iconbtn {
    width: 1.9em; height: 1.9em; border-radius: 50%; border: none; background: var(--ll-fill);
    color: var(--ll-muted); display: flex; align-items: center; justify-content: center; cursor: pointer; position: relative;
    transition: background 150ms ease, color 150ms ease;
}
.ll-iconbtn:hover { background: rgba(53, 121, 214, 0.2); color: var(--ll-text); }
.ll-iconbtn svg { width: 0.85em; height: 0.85em; }

.ll-nav { display: flex; flex-direction: column; gap: 0.1em; min-height: 0; overflow-y: auto; }
.ll-nav__item {
    display: flex; align-items: center; gap: 0.6em; width: 100%; padding: 0.32em 0.5em; border: none; border-radius: 0.45em;
    background: none; color: var(--ll-text); font: inherit; font-size: 0.9em; text-align: left; cursor: pointer;
}
.ll-nav__item:hover { background: rgba(53, 121, 214, 0.08); }
.ll-nav__item[aria-current="page"] { background: var(--ll-card); color: var(--ll-accent-2); font-weight: 600; box-shadow: inset 0 0 0 1px var(--ll-hairline); }
.ll-nav__tile {
    --ll-tile: var(--ll-accent);
    width: 1.55em; height: 1.55em; border-radius: 0.36em; display: flex; align-items: center; justify-content: center; flex-shrink: 0;
    background: var(--ll-tile); color: var(--ll-tile-ink, #fff);
}
.ll-nav__tile svg { width: 0.85em; height: 0.85em; }
.ll-nav__spacer { flex: 1; }
.ll-nav__note { padding: 0.6em 0.6em 0.2em; font-size: 0.72em; color: var(--ll-dim); }

.ll-column { display: flex; flex-direction: column; gap: 0.8em; min-height: 0; min-width: 0; padding: 1.05em 1.6em 1em; }
.ll-main { flex: 1; min-height: 0; overflow-y: auto; overflow-x: hidden; display: flex; flex-direction: column; gap: 1.4em; padding: 0 0.4em 1em 0; }
.ll-main:not(.ll-main--fill) > * { flex-shrink: 0; width: 100%; max-width: 62em; margin-inline: auto; }
.ll-footer {
    display: flex; align-items: center; justify-content: flex-end; gap: 0.7em;
    /* Aligns with .ll-main, which keeps 0.4em on the right for its scrollbar. */
    width: 100%; max-width: 62em; margin-left: max(0px, calc((100% - 62.4em) / 2));
    padding: 0.7em 0 0; border-top: 1px solid var(--ll-hairline);
}
.ll-footer__note { margin-right: auto; font-size: 0.8em; color: var(--ll-muted); }

.ll-page-head { display: flex; flex-direction: column; gap: 0.3em; padding: 0 0.6em; }
.ll-page-head__title { margin: 0; font-family: var(--ll-display-font); font-size: 1.3em; font-weight: 600; letter-spacing: 0.01em; line-height: 1.2; color: var(--ll-accent-2); }
.ll-page-head::after { content: ""; height: 1px; margin-top: 0.3em; background: var(--ll-hairline); }
.ll-page-head__text { margin: 0; font-size: 0.82em; color: var(--ll-muted); }
.ll-grid { display: grid; gap: 1em; align-items: start; }
.ll-grid--2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.ll-row { display: flex; align-items: center; gap: 0.6em; flex-wrap: wrap; }
.ll-row--end { justify-content: flex-end; }
.ll-stack { display: flex; flex-direction: column; gap: 0.6em; }

.ll-section { display: flex; flex-direction: column; gap: 0.4em; }
.ll-section__head { display: flex; align-items: flex-end; gap: 0.7em; padding: 0 0.6em; min-height: 1.4em; }
.ll-section__title { margin: 0; font-size: 0.74em; font-weight: 600; text-transform: uppercase; letter-spacing: 0.08em; color: var(--ll-accent); }
.ll-section__aside { margin-left: auto; display: flex; gap: 0.2em; align-items: center; }
.ll-section__body {
    display: flex; flex-direction: column; padding: 0.1em 0.85em;
    background: var(--ll-card); border: 1px solid var(--ll-hairline); border-radius: 0.65em;
    box-shadow: 0 0.1em 0.35em rgba(120, 90, 30, 0.08);
}
.ll-section__body > :not(.ll-switch):not(.ll-form-row):not(.ll-link-row) { margin: 0.65em 0; }
.ll-section__body > :is(.ll-button:not(.ll-button--wide), .ll-seg) { align-self: flex-start; }
.ll-section__body > :is(.ll-switch, .ll-form-row, .ll-link-row) + :is(.ll-switch, .ll-form-row, .ll-link-row) { border-top: 1px solid var(--ll-line); }
.ll-section__description { margin: 0; padding: 0 0.6em; font-size: 0.78em; line-height: 1.4; color: var(--ll-muted); white-space: pre-line; }
.ll-placeholder { padding: 1.2em 0; }

.ll-form-row { display: flex; align-items: center; justify-content: space-between; gap: 1em; min-height: 2.7em; padding: 0.45em 0; }
.ll-form-row__texts { flex: 1; min-width: 0; }
.ll-form-row__label { margin: 0; font-size: 0.92em; overflow-wrap: anywhere; }
.ll-form-row__description { margin: 0.1em 0 0; font-size: 0.78em; color: var(--ll-muted); }
.ll-form-row__control { display: flex; align-items: center; gap: 0.4em; flex-shrink: 0; }
.ll-form-row__value { color: var(--ll-muted); font-size: 0.92em; text-align: right; }
.ll-form-row--off .ll-form-row__label { color: var(--ll-dim); }
.ll-form-row:has(select:disabled) .ll-form-row__label { color: var(--ll-dim); }
.ll-mark { display: flex; width: 1em; justify-content: center; }
.ll-mark svg { width: 0.9em; height: 0.9em; }
.ll-mark--on { color: var(--ll-ok); }
.ll-mark--off { color: var(--ll-dim); }

.ll-text { margin: 0; line-height: 1.45; white-space: pre-line; overflow-wrap: anywhere; }
.ll-text--muted { color: var(--ll-muted); font-size: 0.86em; }
.ll-text--small { font-size: 0.78em; color: var(--ll-muted); }
.ll-text--callout, .ll-text--warning, .ll-text--danger, .ll-text--success { font-size: 0.8em; }
.ll-text--callout { color: var(--ll-muted); }
.ll-text--warning { color: #8a4a00; }
.ll-text--danger { color: var(--ll-danger-text); }
.ll-text--success { color: var(--ll-ok); }

.ll-button {
    display: inline-flex; align-items: center; justify-content: center; gap: 0.4em; position: relative;
    padding: 0.36em 0.9em; border-radius: 0.45em; border: none;
    background: transparent; color: var(--ll-accent-2); font: inherit; font-size: 0.86em; font-weight: 600;
    cursor: pointer; text-decoration: none; text-align: center; line-height: 1.25; user-select: none; white-space: nowrap;
    box-shadow: inset 0 0 0 1.5px var(--ll-accent-fill);
    transition: background 120ms ease, color 120ms ease, filter 120ms ease;
}
.ll-button:hover { background: rgba(53, 121, 214, 0.12); }
.ll-button:active { background: rgba(53, 121, 214, 0.2); }
.ll-button svg, .ll-button img { width: 1em; height: 1em; object-fit: contain; }
.ll-button--primary { background: var(--ll-accent-fill); color: var(--ll-accent-ink); }
.ll-button--primary:hover { background: var(--ll-accent-hover); box-shadow: inset 0 0 0 1.5px var(--ll-accent-hover); }
.ll-button--primary:active { background: #2459a6; box-shadow: inset 0 0 0 1.5px #2459a6; }
.ll-button--ghost { background: transparent; box-shadow: none; color: var(--ll-accent-2); }
.ll-button--ghost:hover { background: rgba(53, 121, 214, 0.1); }
.ll-button--danger { background: transparent; color: var(--ll-danger-text); box-shadow: inset 0 0 0 1.5px rgba(200, 64, 47, 0.6); }
.ll-button--danger:hover { background: rgba(200, 64, 47, 0.08); }
.ll-button--destructive { color: var(--ll-danger-text); }
.ll-button--icon { padding: 0.4em; }
.ll-button--wide { width: 100%; padding-block: 0.55em; }
.ll-button[aria-disabled="true"], .ll-button:disabled { opacity: 0.55; cursor: not-allowed; }
.ll-button[aria-disabled="true"]:hover, .ll-button:disabled:hover { background: transparent; }
.ll-button--primary[aria-disabled="true"]:hover { background: var(--ll-accent-fill); }

.ll-button.ll-link-row {
    display: flex; width: 100%; justify-content: space-between; padding: 0.75em 0; border-radius: 0; background: none; box-shadow: none;
    color: var(--ll-text); font-size: 0.92em; font-weight: 400; text-align: left;
}
.ll-button.ll-link-row::after { content: "›"; color: var(--ll-dim); font-size: 1.3em; line-height: 0.8; }
.ll-button.ll-link-row--external::after { content: "↗"; font-size: 1em; line-height: 1; }
.ll-button.ll-link-row:hover { background: none; color: var(--ll-accent-2); }

.ll-tooltip {
    position: absolute; top: 50%; transform: translateY(-50%); white-space: nowrap; pointer-events: none; z-index: 5;
    background: rgba(16, 34, 56, 0.96); color: #f4f8ff; border: 1px solid rgba(16, 34, 56, 0.96);
    box-shadow: 0 0.3em 1em rgba(0, 0, 0, 0.35);
    padding: 0.35em 0.65em; border-radius: 0.5em; font-size: 0.75em; font-weight: 500; opacity: 0; transition: opacity 150ms ease;
}
.ll-tooltip--left { right: calc(100% + 0.6em); }
.ll-tooltip--right { left: calc(100% + 0.6em); }
.ll-tooltip--top { top: auto; bottom: calc(100% + 0.5em); left: 50%; transform: translateX(-50%); }
:hover > .ll-tooltip { opacity: 1; transition-delay: 250ms; }

.ll-input {
    width: 100%; padding: 0.4em 0.65em; border-radius: 0.45em; border: 1px solid var(--ll-hairline);
    background: var(--ll-field); color: var(--ll-text); font: inherit; font-size: 0.9em; outline: none; resize: none;
    color-scheme: light; transition: border-color 150ms ease, box-shadow 150ms ease, background 150ms ease;
}
.ll-input:hover:not(:disabled):not(:focus) { border-color: var(--ll-accent-fill); }
.ll-input:focus { border-color: var(--ll-accent-fill); box-shadow: 0 0 0 0.2em rgba(53, 121, 214, 0.25); }
.ll-input::placeholder { color: var(--ll-dim); }
.ll-input:disabled { opacity: 0.62; cursor: not-allowed; }
textarea.ll-input { line-height: 1.5; }
.ll-input--valid { border-color: var(--ll-ok) !important; box-shadow: 0 0 0 0.2em rgba(46, 139, 69, 0.2) !important; }
.ll-input--invalid { border-color: var(--ll-danger) !important; box-shadow: 0 0 0 0.2em rgba(200, 64, 47, 0.2) !important; }
.ll-pin { display: flex; gap: 0.45em; }
.ll-input--pin {
    width: 2em; height: 2.3em; padding: 0; text-align: center; font-size: 1.15em; font-weight: 500;
    font-variant-numeric: tabular-nums; border-radius: 0.45em;
}
.ll-field-label { margin: 0; font-size: 0.75em; font-weight: 500; color: var(--ll-muted); text-transform: uppercase; letter-spacing: 0.03em; }

.ll-switch {
    display: flex; align-items: center; justify-content: space-between; gap: 1em; position: relative;
    min-height: 2.7em; padding: 0.45em 0; cursor: pointer; user-select: none;
}
.ll-switch__texts { min-width: 0; }
.ll-switch__label { margin: 0; font-size: 0.92em; }
.ll-switch__description { margin: 0.1em 0 0; font-size: 0.78em; color: var(--ll-muted); }
.ll-switch__track {
    width: 2.2em; height: 1.3em; border-radius: 1em; background: rgba(43, 36, 24, 0.18); position: relative; flex-shrink: 0;
    transition: background 200ms ease;
}
.ll-switch__track::after {
    content: ""; position: absolute; top: 0.1em; left: 0.1em; width: 1.1em; height: 1.1em; border-radius: 50%;
    background: #f0f6ff; box-shadow: 0 0.06em 0.2em rgba(30, 60, 100, 0.24);
    transition: transform 250ms var(--ll-ease);
}
.ll-switch[aria-checked="true"] .ll-switch__track { background: var(--ll-accent-fill); }
.ll-switch[aria-checked="true"] .ll-switch__track::after { transform: translateX(0.9em); }
.ll-switch[aria-disabled="true"] { cursor: not-allowed; }
.ll-switch[aria-disabled="true"] .ll-switch__track, .ll-switch[aria-disabled="true"] .ll-switch__texts { opacity: 0.62; }

.ll-seg { display: flex; flex-wrap: wrap; gap: 0.1em; padding: 0.12em; border-radius: 0.5em; background: var(--ll-fill); }
.ll-seg__opt {
    flex: 1 1 auto; padding: 0.3em 0.85em; border: none; border-radius: 0.4em; background: transparent;
    color: var(--ll-text); font: inherit; font-size: 0.84em; cursor: pointer; white-space: nowrap;
    transition: background 150ms ease;
}
.ll-seg__opt[aria-checked="true"] { background: var(--ll-field); color: var(--ll-accent-2); font-weight: 600; box-shadow: inset 0 0 0 1px var(--ll-hairline), 0 0.06em 0.2em rgba(120, 90, 30, 0.15); }
.ll-seg__opt:disabled { opacity: 0.45; cursor: not-allowed; }
.ll-seg__opt[aria-checked="true"]:disabled { opacity: 0.75; }

select.ll-input { cursor: pointer; }
select.ll-input option { background: #f0f6ff; color: var(--ll-text); }
select.ll-popup {
    width: auto; min-width: 10em; padding: 0.32em 2em 0.32em 0.75em; border-radius: 0.45em; border: 1px solid var(--ll-hairline);
    font-size: 0.86em; background-color: var(--ll-field); box-shadow: none;
    appearance: none; -webkit-appearance: none;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 14'%3E%3Cpath d='M2 5l3-3 3 3M2 9l3 3 3-3' fill='none' stroke='%239c7621' stroke-width='1.4' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");
    background-repeat: no-repeat; background-position: right 0.65em center; background-size: 0.55em auto;
}
select.ll-popup:hover:not(:disabled) { border-color: var(--ll-accent-fill); }

.ll-chip { display: inline-flex; align-items: center; gap: 0.3em; white-space: nowrap; font-size: 0.78em; color: var(--ll-muted); }
.ll-chip svg { width: 0.95em; height: 0.95em; }
.ll-chip--ok { color: var(--ll-ok); }
.ll-chip--info { color: var(--ll-info-text); }
.ll-chip--warn { color: #8a4a00; }
.ll-chip--danger { color: var(--ll-danger-text); }
.ll-chip--accent { color: var(--ll-accent-2); }
.ll-empty { padding: 1.6em 1em; text-align: center; color: var(--ll-muted); font-size: 0.9em; }

.ll-section__body > .ll-event-log { margin: 0 !important; }
.ll-event-log { display: flex; flex-direction: column; }
.ll-event-log__row { display: grid; grid-template-columns: 11.5em minmax(0, 1fr); gap: 1em; padding: 0.6em 0; font-size: 0.85em; }
.ll-event-log__row + .ll-event-log__row { border-top: 1px solid var(--ll-line); }
.ll-event-log__row--warning { color: var(--ll-danger-text); }
.ll-event-log__time { color: var(--ll-muted); font-variant-numeric: tabular-nums; }

.ll-members { display: flex; flex-direction: column; gap: 0.6em; }
.ll-members__chips {
    display: flex; flex-wrap: wrap; align-content: flex-start; gap: 0.4em; min-height: 3.2em; max-height: 11em; overflow-y: auto;
    padding: 0.55em; border-radius: 0.65em; background: var(--ll-fill-2);
}
.ll-members__chip {
    display: inline-flex; align-items: center; gap: 0.3em; padding: 0.28em 0.4em 0.28em 0.75em; border-radius: 1em;
    background: var(--ll-fill); font-size: 0.85em; font-variant-numeric: tabular-nums;
}
.ll-members__remove {
    width: 1.3em; height: 1.3em; border-radius: 50%; border: none; background: rgba(43, 36, 24, 0.08); color: var(--ll-muted);
    cursor: pointer; font: inherit; font-weight: 700; padding: 0; line-height: 1; display: inline-flex; align-items: center; justify-content: center;
}
.ll-members__remove:hover { background: var(--ll-danger); color: #fff; }
.ll-members__empty { color: var(--ll-dim); font-size: 0.85em; padding: 0.2em; }

/* Fills the height: the list scrolls in its card, Apply stays visible. */
.ll-main--fill { overflow: hidden; }
.ll-sync { flex: 1; min-height: 0; display: grid; grid-template-columns: minmax(0, 1fr) 21em; gap: 1.2em; }
.ll-sync__side { display: flex; flex-direction: column; gap: 1em; min-height: 0; }
.ll-sync__zones { flex: 1; min-height: 0; }
.ll-sync__zones > .ll-section__body { flex: 1; min-height: 0; }
.ll-sync__list { flex: 1; min-height: 4em; overflow-y: auto; display: flex; flex-direction: column; margin: 0 -0.85em !important; }
.ll-sync__list > * { flex-shrink: 0; }
.ll-zone-row {
    display: flex; align-items: center; gap: 0.75em; width: 100%; padding: 0.55em 0.85em; position: relative;
    background: transparent; border: none; color: var(--ll-text); font: inherit; font-size: 0.9em;
    text-align: left; cursor: pointer; transition: background 120ms ease;
}
.ll-zone-row + .ll-zone-row::before {
    content: ""; position: absolute; top: 0; left: 2.9em; right: 0; height: 1px; background: var(--ll-line);
}
.ll-zone-row:hover:not(:disabled), .ll-zone-row--hover { background: rgba(53, 121, 214, 0.07); }
.ll-zone-row:active:not(:disabled) { background: rgba(53, 121, 214, 0.12); }
.ll-zone-row__tick {
    width: 1.3em; height: 1.3em; border-radius: 50%; border: 1.5px solid var(--ll-line-strong); flex-shrink: 0;
    display: flex; align-items: center; justify-content: center; color: var(--ll-accent-ink);
    transition: background 150ms ease, border-color 150ms ease;
}
.ll-zone-row__tick svg { width: 0.7em; height: 0.7em; opacity: 0; transform: scale(0.6); transition: opacity 150ms ease, transform 200ms var(--ll-ease); }
.ll-zone-row__name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ll-zone-row--selected { background: rgba(216, 178, 96, 0.14); }
.ll-zone-row--selected .ll-zone-row__tick { background: var(--ll-accent-fill); border-color: var(--ll-accent-fill); }
.ll-zone-row--selected .ll-zone-row__tick svg { opacity: 1; transform: none; }
.ll-zone-row:disabled { opacity: 0.6; cursor: not-allowed; }

.ll-stage { pointer-events: none; border: 1px solid var(--ll-hairline); border-radius: 1.2em; z-index: 11; }
.ll-zone {
    position: fixed; z-index: 12; padding: 0; border: 2px dashed rgba(235, 187, 106, 0.85); border-radius: 0.35em;
    background: rgba(216, 178, 96, 0.14); cursor: pointer; transition: background 120ms ease, box-shadow 120ms ease, border-color 120ms ease;
}
.ll-zone:hover, .ll-zone--hover { background: rgba(235, 187, 106, 0.3); }
.ll-zone--synced { border: 2px solid var(--ll-info); background: rgba(10, 132, 255, 0.2); }
.ll-zone--limited {
    border: 2px solid rgba(255, 69, 58, 0.85); cursor: not-allowed;
    background: repeating-linear-gradient(45deg, rgba(255, 69, 58, 0.3) 0 0.35em, rgba(255, 69, 58, 0.06) 0.35em 0.7em);
}
.ll-zone--selected {
    border: 3px solid #a7c8f2; background: rgba(167, 200, 242, 0.48);
    box-shadow: 0 0 0 2px rgba(0, 0, 0, 0.45), 0 0 1.1em rgba(255, 213, 138, 0.6);
}
.ll-zone--current { outline: 2px dotted #4b7fbd; outline-offset: 3px; }
.ll-legend { display: flex; flex-wrap: wrap; gap: 0.5em 1em; }
.ll-sync__zones .ll-legend { margin-top: 0 !important; padding-top: 0.65em; border-top: 1px solid var(--ll-line); }
.ll-legend__item { display: flex; align-items: center; gap: 0.45em; font-size: 0.78em; color: var(--ll-muted); }
.ll-legend__swatch { width: 1.1em; height: 1.1em; position: static; cursor: default; flex-shrink: 0; }

.ll-toasts { position: fixed; top: 1vh; right: 1vw; display: flex; flex-direction: column; gap: 0.5em; z-index: 100001; width: min(380px, 80vw); }
.ll-toast {
    display: flex; gap: 0.65em; align-items: flex-start; padding: 0.8em 1em; border-radius: 16px; cursor: pointer;
    background: rgba(232, 221, 197, 0.96); color: var(--ll-text);
    -webkit-backdrop-filter: blur(24px) saturate(180%); backdrop-filter: blur(24px) saturate(180%);
    box-shadow: 0 10px 30px rgba(60, 40, 10, 0.25); border: 1px solid var(--ll-hairline);
    font-family: var(--ll-ui-font); font-size: 15px; -webkit-font-smoothing: antialiased;
    animation: ll-toast-in 380ms var(--ll-ease);
}
.ll-toast::before { content: ""; width: 0.55em; height: 0.55em; margin-top: 0.42em; border-radius: 50%; flex-shrink: 0; background: var(--ll-accent); }
.ll-toast--success::before { background: var(--ll-ok); }
.ll-toast--error::before { background: var(--ll-danger); }
.ll-toast--warning::before { background: var(--ll-warn); }
.ll-toast:has(.ll-toast__spinner)::before { display: none; }
.ll-toast__title { font-weight: 600; margin: 0 0 0.15em; }
.ll-toast__message { margin: 0; overflow-wrap: anywhere; color: rgba(15, 11, 6, 0.9); }
.ll-toast__spinner {
    width: 1.1em; height: 1.1em; flex-shrink: 0; margin-top: 0.15em; border-radius: 50%;
    border: 2.5px solid rgba(53, 121, 214, 0.2); border-top-color: var(--ll-accent); animation: ll-spin 800ms linear infinite;
}

.ll-modal-overlay {
    position: fixed; inset: 0; z-index: 100000; display: flex; align-items: center; justify-content: center; padding: 20px;
    background: rgba(8, 6, 3, 0.55); font-family: var(--ll-ui-font); color: #102238; -webkit-font-smoothing: antialiased;
    animation: ll-fade-in 200ms ease-out;
}
.ll-modal {
    --ll-modal-accent: var(--ll-accent-fill);
    position: relative; width: 100%; max-width: 560px; overflow: hidden; border-radius: 16px; outline: none;
    background: #e7f0fc; color: #102238; border: 1px solid var(--ll-hairline);
    box-shadow: 0 30px 80px rgba(0, 0, 0, 0.55);
    animation: ll-modal-in 320ms var(--ll-ease);
}
.ll-modal__frame, .ll-modal__frame::after { position: absolute; pointer-events: none; }
.ll-modal__frame { inset: 10px; }
.ll-modal__frame::after { content: ""; inset: 6px; opacity: 0.55; }
.ll-modal__frame, .ll-modal__frame::after {
    --len: 56px;
    background:
        linear-gradient(var(--ll-modal-accent), var(--ll-modal-accent)) left top / var(--len) 1.5px,
        linear-gradient(var(--ll-modal-accent), var(--ll-modal-accent)) left top / 1.5px var(--len),
        linear-gradient(var(--ll-modal-accent), var(--ll-modal-accent)) right top / var(--len) 1.5px,
        linear-gradient(var(--ll-modal-accent), var(--ll-modal-accent)) right top / 1.5px var(--len),
        linear-gradient(var(--ll-modal-accent), var(--ll-modal-accent)) left bottom / var(--len) 1.5px,
        linear-gradient(var(--ll-modal-accent), var(--ll-modal-accent)) left bottom / 1.5px var(--len),
        linear-gradient(var(--ll-modal-accent), var(--ll-modal-accent)) right bottom / var(--len) 1.5px,
        linear-gradient(var(--ll-modal-accent), var(--ll-modal-accent)) right bottom / 1.5px var(--len);
    background-repeat: no-repeat;
}
.ll-modal__frame::after { --len: 36px; }
.ll-modal__head { position: relative; display: flex; align-items: center; gap: 12px; padding: 28px 36px 6px; }
.ll-modal__title { font-family: var(--ll-display-font); font-size: 26px; font-weight: 600; letter-spacing: 0.01em; color: var(--ll-accent); line-height: 1.15; }
.ll-modal__mark { width: 44px; height: 44px; object-fit: contain; flex-shrink: 0; }
.ll-modal__close { margin-left: auto; flex-shrink: 0; align-self: flex-start; }
.ll-modal__body {
    position: relative; display: flex; flex-direction: column; gap: 12px; max-height: 65vh; overflow-y: auto;
    margin-right: 18px; padding: 10px 8px 22px 36px; font-size: 16px; line-height: 1.55; color: #102238;
}
.ll-modal__body p { margin: 0; }
.ll-modal__body h3 { font-family: var(--ll-display-font); font-size: 18px; font-weight: 600; color: var(--ll-accent); }
.ll-modal__body::-webkit-scrollbar { width: 10px; }
.ll-modal__body::-webkit-scrollbar-button { display: none; height: 0; }
.ll-modal__body::-webkit-scrollbar-track {
    margin: 6px 0; border-radius: 10px; border: 4px solid transparent; background-clip: padding-box;
    background-color: rgba(53, 121, 214, 0.14);
}
.ll-modal__body::-webkit-scrollbar-thumb {
    border-radius: 10px; border: 3px solid transparent; background-clip: padding-box;
    background-color: var(--ll-modal-accent); min-height: 40px;
}
.ll-modal__body::-webkit-scrollbar-thumb:hover { background-color: var(--ll-accent-hover); border-width: 2px; }
@supports not selector(::-webkit-scrollbar) {
    .ll-modal__body { scrollbar-width: thin; scrollbar-color: var(--ll-modal-accent) transparent; }
}
.ll-modal__warning { font-weight: 600; color: #9a1d16; background: rgba(168, 50, 31, 0.08); border-radius: 10px; padding: 12px 14px; }
.ll-modal__foot { position: relative; display: flex; justify-content: flex-end; gap: 12px; padding: 4px 36px 30px; }
.ll-modal__foot--wide > .ll-button { flex: 1; justify-content: center; }
.ll-modal .ll-button {
    font-size: 16px; font-weight: 600; padding: 9px 22px; border-radius: 8px; gap: 0.5em;
    background: transparent; color: var(--ll-accent-2); border: 1.5px solid var(--ll-modal-accent); box-shadow: none;
    transition: background 150ms ease, border-color 150ms ease, color 150ms ease;
}
.ll-modal .ll-button:hover { background: rgba(53, 121, 214, 0.12); }
.ll-modal .ll-button:active { background: rgba(53, 121, 214, 0.2); filter: none; }
.ll-modal .ll-button--primary { background: var(--ll-modal-accent); color: #fff; }
.ll-modal .ll-button--primary:hover { background: var(--ll-accent-hover); border-color: var(--ll-accent-hover); }
.ll-modal .ll-button--primary:active { background: #2459a6; border-color: #2459a6; }
.ll-modal .ll-button svg { width: 0.95em; height: 0.95em; }
.ll-modal .ll-input { font-size: 16px; background: var(--ll-field); color: #102238; border: 1px solid var(--ll-hairline); color-scheme: light; }
.ll-modal .ll-input:hover:not(:disabled):not(:focus) { background: var(--ll-field); border-color: var(--ll-modal-accent); }
.ll-modal .ll-input::placeholder { color: rgba(15, 11, 6, 0.55); }
.ll-modal :focus-visible { outline-color: var(--ll-modal-accent); }

.ll-local { background: rgba(68, 132, 203, 0.12); border-radius: 0.5em; padding: 0.3em 0.6em; margin: 0.2em 0; }
.ll-local__action { display: inline-flex; margin: 0.3em 0.4em 0 0; padding: 0.25em 0.85em; font-size: 0.9em; border-radius: 1em; }

@keyframes ll-toast-in { from { opacity: 0; transform: translateY(-12px) scale(0.97); } to { opacity: 1; transform: none; } }
@keyframes ll-modal-in { from { opacity: 0; transform: scale(0.94); } to { opacity: 1; transform: none; } }
@keyframes ll-fade-in { from { opacity: 0; } to { opacity: 1; } }
@keyframes ll-spin { to { transform: rotate(360deg); } }
@keyframes ll-pulse { 50% { outline-color: rgba(75, 127, 189, 0.25); } }
.ll-zone--current { animation: ll-pulse 1.2s ease-in-out infinite; }

@media (prefers-reduced-motion: reduce) {
    .ll-toast, .ll-modal { animation: ll-fade-in 200ms ease-out; }
    .ll-toast__spinner { animation-duration: 2400ms; }
    .ll-zone--current { animation: none; }
    .ll-switch__track::after { transition: none; }
    .ll-button:active, .ll-iconbtn:active, .ll-nav__item:active, .ll-seg__opt:active { transform: none; }
}
@media (prefers-reduced-transparency: reduce) {
    .ll-toast { background: #e7f0fc; -webkit-backdrop-filter: none; backdrop-filter: none; }
}
@media (prefers-contrast: more) {
    :root { --ll-hairline: #7099c8; --ll-line: rgba(80, 120, 175, 0.6); --ll-muted: rgba(16, 34, 56, 0.84); }
    .ll-seg { border: 1px solid #7099c8; }
}
`;

export function ensureStyles(fontFamily?: string): void {
    if (fontFamily) document.documentElement.style.setProperty("--ll-font", fontFamily);
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = CSS;
    document.head.append(style);
}
