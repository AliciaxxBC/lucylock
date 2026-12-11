// ==UserScript==
// @name         Lucy Lock (Development)
// @namespace    https://github.com/AliciaxxBC/lucylock
// @version      0.2.1
// @description  Loads the latest tested Lucy Lock development build for Bondage Club.
// @author       AliciaxxBC
// @match        https://www.bondageprojects.elementfx.com/R*/*
// @match        https://bondageprojects.elementfx.com/R*/*
// @match        https://www.bondage-europe.com/R*/*
// @match        https://bondage-europe.com/R*/*
// @match        https://www.bondageeurope.com/R*/*
// @match        https://bondageeurope.com/R*/*
// @match        https://www.bondage-asia.com/club/R*
// @run-at       document-end
// @inject-into  page
// @grant        none
// @updateURL    https://raw.githubusercontent.com/AliciaxxBC/lucylock/foundation/0.1.0/lucy-lock.user.js
// @downloadURL  https://raw.githubusercontent.com/AliciaxxBC/lucylock/foundation/0.1.0/lucy-lock.user.js
// @supportURL   https://github.com/AliciaxxBC/lucylock/issues
// ==/UserScript==

(() => {
  "use strict";

  // The development CI publishes this exact file only after type checks,
  // automated tests and the browser build succeed.
  const BUILD_URL =
    "https://raw.githubusercontent.com/AliciaxxBC/lucylock/foundation/0.1.0/dist/bundle.js";
  const GUARD = Symbol.for("lucy-lock.loader.0.2.1");

  if (window[GUARD]) return;
  window[GUARD] = true;

  const load = (attempt = 1) => {
    const script = document.createElement("script");
    script.src = `${BUILD_URL}?v=${Date.now()}`;
    script.crossOrigin = "anonymous";
    script.dataset.lucyLock = "0.2.1";

    script.onerror = () => {
      script.remove();

      if (attempt < 4) {
        window.setTimeout(() => load(attempt + 1), attempt * 2500);
      } else {
        console.error(
          "[Lucy Lock] The development bundle could not be loaded. " +
          "Check the latest GitHub Actions run for the foundation/0.1.0 branch."
        );
      }
    };

    document.head.appendChild(script);
  };

  load();
})();
