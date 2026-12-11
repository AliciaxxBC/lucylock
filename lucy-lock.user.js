// ==UserScript==
// @name         Lucy Lock
// @namespace    https://github.com/AliciaxxBC/lucylock
// @version      0.1.0
// @description  Lucy Lock modular local-first locking foundation for Bondage Club.
// @author       AliciaxxBC
// @match        https://www.bondageprojects.elementfx.com/R*/*
// @match        https://bondageprojects.elementfx.com/R*/*
// @match        https://www.bondage-europe.com/R*/*
// @match        https://bondage-europe.com/R*/*
// @match        https://www.bondageeurope.com/R*/*
// @match        https://bondageeurope.com/R*/*
// @match        https://www.bondage-asia.com/club/R*
// @run-at       document-end
// @grant        none
// @updateURL    https://raw.githubusercontent.com/AliciaxxBC/lucylock/main/lucy-lock.user.js
// @downloadURL  https://raw.githubusercontent.com/AliciaxxBC/lucylock/main/lucy-lock.user.js
// ==/UserScript==

(() => {
  "use strict";
  const BUILD_URL = "https://aliciaxxbc.github.io/lucylock/dist/index.js";
  const GUARD = Symbol.for("lucy-lock.loader.0.1.0");
  if (window[GUARD]) return;
  window[GUARD] = true;

  const load = (attempt = 1) => {
    const script = document.createElement("script");
    script.type = "module";
    script.src = `${BUILD_URL}?v=${Date.now()}`;
    script.crossOrigin = "anonymous";
    script.dataset.lucyLock = "0.1.0";
    script.onerror = () => {
      script.remove();
      if (attempt < 4) window.setTimeout(() => load(attempt + 1), attempt * 2500);
      else console.error("[Lucy Lock] Bundle could not be loaded. Check GitHub Pages deployment.");
    };
    document.head.appendChild(script);
  };
  load();
})();
