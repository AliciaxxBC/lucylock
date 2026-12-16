// ==UserScript==
// @name         Lucy Lock
// @namespace    https://github.com/AliciaxxBC/lucylock
// @version      0.6.0
// @description  Lucy Lock for Bondage Club — blue, independent, auto-updating.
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
// @icon         https://raw.githubusercontent.com/AliciaxxBC/lucylock/main/assets/lucy-lock.svg
// @downloadURL  https://raw.githubusercontent.com/AliciaxxBC/lucylock/main/lucy-lock.user.js
// @updateURL    https://raw.githubusercontent.com/AliciaxxBC/lucylock/main/lucy-lock.user.js
// ==/UserScript==

(() => {
    "use strict";
    const VERSION = "0.6.0";
    const INSTANCE_KEY = "__LUCY_LOCK_LOADER__";
    const previous = window[INSTANCE_KEY];
    if (previous?.version === VERSION) return;
    window[INSTANCE_KEY] = { version: VERSION };

    const BUILD_URL = "https://aliciaxxbc.github.io/lucylock/bundle.js";
    const load = (attempt) => {
        const script = document.createElement("script");
        script.crossOrigin = "anonymous";
        script.src = `${BUILD_URL}?_=${Date.now()}`;
        script.onload = () => script.remove();
        script.onerror = () => {
            script.remove();
            if (attempt < 20) setTimeout(() => load(attempt + 1), Math.min(attempt * 3000, 15000));
            else console.error("[Lucy Lock Loader] Could not download the Pages loader after 20 attempts.");
        };
        (document.head || document.documentElement).appendChild(script);
    };
    load(1);
})();
