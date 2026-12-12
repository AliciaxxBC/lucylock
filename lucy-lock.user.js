// ==UserScript==
// @name         Lucy Lock
// @namespace    https://github.com/AliciaxxBC/lucylock
// @version      0.5.0
// @description  Loads Lucy Lock for Bondage Club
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
    const LOADER_VERSION = "0.5.0";
    const INSTANCE_KEY = "__LUCY_LOCK_LOADER__";
    const previous = window[INSTANCE_KEY];
    if (previous && previous.version === LOADER_VERSION) return;
    window[INSTANCE_KEY] = { version: LOADER_VERSION };

    // Versioned query prevents a stale CDN response from keeping an old GUI/runtime.
    const BUILD_URL = "https://cdn.jsdelivr.net/gh/AliciaxxBC/lucylock@main/dist/bundle.js?v=0.5.0";
    function load(attempt) {
        const script = document.createElement("script");
        script.src = BUILD_URL + "&_=" + Date.now();
        script.crossOrigin = "anonymous";
        script.onload = () => script.remove();
        script.onerror = () => {
            script.remove();
            if (attempt < 5) setTimeout(() => load(attempt + 1), attempt * 2000);
            else console.error("[Lucy Lock Loader] Could not download the runtime bundle after five attempts.");
        };
        (document.head || document.documentElement).appendChild(script);
    }
    setTimeout(() => load(1), 2000);
})();
