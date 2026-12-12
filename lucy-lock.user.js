// ==UserScript==
// @name         Lucy Lock
// @namespace    https://github.com/AliciaxxBC/lucylock
// @version      0.2.5
// @description  Loads the latest CI-tested Lucy Lock build for Bondage Club.
// @include      /^https:\/\/([^/]+\.)?(bondageprojects\.elementfx\.com|bondage-(europe|asia)\.com|bondageeurope\.com|bondageprojects\.com)(\/.*)?$/
// @exclude      *://*/changelog.html*
// @run-at       document-end
// @inject-into  page
// @author       AliciaxxBC
// @noframes
// @grant        none
// @homepageURL  https://github.com/AliciaxxBC/lucylock
// @supportURL   https://github.com/AliciaxxBC/lucylock/issues
// @downloadURL  https://raw.githubusercontent.com/AliciaxxBC/lucylock/main/lucy-lock.user.js
// @updateURL    https://raw.githubusercontent.com/AliciaxxBC/lucylock/main/lucy-lock.user.js
// ==/UserScript==

(() => {
  "use strict";

  const ROOT = window;
  const INSTANCE_KEY = "__LUCY_LOCK_LOADER__";
  const BUILD_URL =
    "https://raw.githubusercontent.com/AliciaxxBC/lucylock/main/dist/bundle.js";

  const previous = ROOT[INSTANCE_KEY];
  if (previous && typeof previous.stop === "function") {
    try { previous.stop(); }
    catch (error) { console.warn("[Lucy Lock] Previous instance cleanup failed:", error); }
  }

  let stopped = false;
  let script = null;
  let retryTimer = null;

  const instance = {
    stop() {
      if (stopped) return;
      stopped = true;
      if (retryTimer !== null) clearTimeout(retryTimer);
      retryTimer = null;
      if (script) {
        script.remove();
        script = null;
      }
      if (ROOT[INSTANCE_KEY] === instance) delete ROOT[INSTANCE_KEY];
    }
  };

  ROOT[INSTANCE_KEY] = instance;

  function load(attempt = 1) {
    if (stopped) return;
    script = document.createElement("script");
    script.src = BUILD_URL + "?v=" + Date.now();
    script.crossOrigin = "anonymous";
    script.dataset.lucyLock = "0.2.5";

    script.onload = () => {
      if (stopped) script?.remove();
      else console.info("[Lucy Lock] Loaded the main-branch build.");
    };

    script.onerror = () => {
      script?.remove();
      script = null;
      if (attempt < 4 && !stopped) {
        retryTimer = setTimeout(() => load(attempt + 1), attempt * 2000);
      } else {
        console.error("[Lucy Lock] Could not load the main-branch bundle. Check GitHub Actions.");
      }
    };

    (document.head || document.documentElement).appendChild(script);
  }

  load();
})();
