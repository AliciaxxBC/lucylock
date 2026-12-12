// ==UserScript==
// @name         Lucy Lock
// @namespace    https://github.com/AliciaxxBC/lucylock
// @version      0.2.8
// @description  Loads the latest tested Lucy Lock build for Bondage Club
// @author       AliciaxxBC
// @match        https://bondageprojects.elementfx.com/*
// @match        https://www.bondageprojects.elementfx.com/*
// @match        https://bondage-europe.com/*
// @match        https://www.bondage-europe.com/*
// @match        https://bondageeurope.com/*
// @match        https://www.bondageeurope.com/*
// @match        https://bondage-asia.com/*
// @match        https://www.bondage-asia.com/*
// @match        https://bondageprojects.com/*
// @match        https://www.bondageprojects.com/*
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

    const script = document.createElement("script");
    script.src =
        "https://raw.githubusercontent.com/AliciaxxBC/lucylock/main/dist/bundle.js?t=" +
        Date.now();

    script.onload = function () {
        console.info("[Lucy Lock] Main-branch bundle loaded.");
    };

    script.onerror = function () {
        console.error(
            "[Lucy Lock] Failed to load the bundle from GitHub. Check the connection and the repository's latest Actions build."
        );
    };

    (document.head || document.documentElement).appendChild(script);
})();
