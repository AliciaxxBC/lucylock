// ==UserScript==
// @name         Lucy Lock
// @namespace    https://github.com/AliciaxxBC/lucylock
// @version      0.3.0
// @description  Loads the latest tested Lucy Lock build for Bondage Club
// @author       AliciaxxBC
// @match        https://bondageprojects.elementfx.com/*
// @match        https://www.bondageprojects.elementfx.com/*
// @match        https://*.bondageprojects.elementfx.com/*
// @match        https://bondage-europe.com/*
// @match        https://www.bondage-europe.com/*
// @match        https://*.bondage-europe.com/*
// @match        https://bondageeurope.com/*
// @match        https://www.bondageeurope.com/*
// @match        https://*.bondageeurope.com/*
// @match        https://bondage-asia.com/*
// @match        https://www.bondage-asia.com/*
// @match        https://*.bondage-asia.com/*
// @match        https://bondageprojects.com/*
// @match        https://www.bondageprojects.com/*
// @match        https://*.bondageprojects.com/*
// @exclude      *://*/changelog.html*
// @run-at       document-end
// @inject-into  page
// @noframes
// @grant        none
// @homepageURL  https://github.com/AliciaxxBC/lucylock
// @supportURL   https://github.com/AliciaxxBC/lucylock/issues
// @downloadURL  https://raw.githubusercontent.com/AliciaxxBC/lucylock/main/lucy-lock.user.js
// @updateURL    https://raw.githubusercontent.com/AliciaxxBC/lucylock/main/lucy-lock.user.js
// ==/UserScript==

(function () {
    "use strict";

    const LOADER_VERSION = "0.3.0";
    const INSTANCE_KEY = "__LUCY_LOCK_LOADER__";
    const ROOT = window;

    const previous = ROOT[INSTANCE_KEY];
    if (previous && previous.version === LOADER_VERSION) return;

    let noticeHost = null;
    let dismissed = false;

    function showLoaderError(title, message) {
        if (dismissed || !document.body) return;
        if (!noticeHost) {
            noticeHost = document.createElement("div");
            noticeHost.id = "lucy-lock-loader-notice";
            const root = noticeHost.attachShadow({ mode: "open" });
            root.innerHTML =
                '<style>' +
                ':host{all:initial;position:fixed;inset:0;z-index:2147483647;pointer-events:none}' +
                '.card{position:fixed;top:18px;right:18px;width:350px;max-width:calc(100vw - 32px);padding:15px 16px;border:1px solid #b65d75;border-radius:14px;background:linear-gradient(145deg,#2a1726,#120d17 75%);box-shadow:0 12px 42px #000b;color:#fcecf5;font:13px/1.45 Inter,Segoe UI,Arial,sans-serif;pointer-events:auto}' +
                '.title{color:#ffdce4;font-size:14px;font-weight:800;margin-bottom:8px}' +
                '.message{color:#d9bdcd;overflow-wrap:anywhere;margin:0 0 12px}' +
                'button{float:right;border:1px solid #9c4e79;border-radius:8px;padding:7px 12px;background:#552742;color:#ffe6f3;font-weight:700;cursor:pointer}' +
                '</style><section class="card" role="alert"><div class="title" id="title"></div>' +
                '<p class="message" id="message"></p><button id="close" type="button">Close</button></section>';
            document.body.appendChild(noticeHost);
            root.querySelector("#close").addEventListener("click", function () {
                dismissed = true;
                noticeHost?.remove();
                noticeHost = null;
            });
        }
        const root = noticeHost.shadowRoot;
        if (root) {
            root.querySelector("#title").textContent = title;
            root.querySelector("#message").textContent = message;
        }
    }

    ROOT[INSTANCE_KEY] = { version: LOADER_VERSION };

    // Match the reliable BCX/BC+ loading sequence, but use jsDelivr to serve
    // the compiled .js bundle with a JavaScript MIME type rather than GitHub's
    // raw text endpoint.
    const BUILD_URL =
        "https://cdn.jsdelivr.net/gh/AliciaxxBC/lucylock@main/dist/bundle.js";

    function load(attempt) {
        const script = document.createElement("script");
        script.src = BUILD_URL + "?_=" + Date.now();
        script.crossOrigin = "anonymous";

        script.onload = function () {
            script.remove();
            console.info("[Lucy Lock Loader] Runtime file downloaded. Waiting for the startup confirmation.");
        };

        script.onerror = function () {
            script.remove();
            if (attempt < 4) {
                setTimeout(function () { load(attempt + 1); }, attempt * 2000);
            } else {
                console.error("[Lucy Lock Loader] Could not load the runtime bundle from jsDelivr.");
                showLoaderError(
                    "Lucy Lock could not load",
                    "The runtime bundle could not be downloaded after four attempts. Check your connection, then reload Bondage Club. The browser console may contain the underlying network or script error."
                );
            }
        };

        (document.head || document.documentElement).appendChild(script);
    }

    setTimeout(function () { load(1); }, 2000);
})();
