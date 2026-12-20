// CrazyGames SDK v3 bridge ("The Last Train: Sleeper Car Escape")
// - Only loads external SDK on CrazyGames hosts (/(^|\.)crazygames\./i) or ?cg=1
//   so 0 "Failed to load resource" errors ever occur on localhost/Render/file://.
// - Awaits SDK.init() before marking sdkReady, deduplicates gameplayStart/Stop,
//   enforces >=1100ms debounce/throttle on gameplay state transitions, and wraps
//   every SDK call and promise in try/catch + .catch(() => {}).
window.CGBridge = (function () {
  const SDK_URL = "https://sdk.crazygames.com/crazygames-sdk-v3.js";
  const PREVIEW_MS = 1200;
  const GP_THROTTLE_MS = 1150;
  const listeners = { adStart: [], adEnd: [] };
  let sdk = null;
  let sdkReady = false;
  let initPromise = null;
  let adActive = false;

  // Gameplay state deduplication + throttle
  let desiredGameplay = false;
  let sentGameplay = false;
  let lastGpSentAt = 0;
  let gpTimer = null;

  function safe(fn) {
    try {
      const r = fn();
      if (r && typeof r.then === "function" && typeof r.catch === "function") {
        r.catch(function () {});
      }
      return r;
    } catch (e) {
      return undefined;
    }
  }

  function emit(kind) {
    listeners[kind].forEach(function (fn) { safe(fn); });
  }

  function flushGameplay() {
    if (gpTimer) { clearTimeout(gpTimer); gpTimer = null; }
    if (!sdkReady || !sdk || !sdk.game) return;
    if (desiredGameplay === sentGameplay) return;
    const now = performance.now();
    const wait = GP_THROTTLE_MS - (now - lastGpSentAt);
    if (lastGpSentAt > 0 && wait > 0) {
      gpTimer = setTimeout(flushGameplay, wait + 20);
      return;
    }
    sentGameplay = desiredGameplay;
    lastGpSentAt = now;
    if (sentGameplay) {
      safe(function () { return sdk.game.gameplayStart(); });
    } else {
      safe(function () { return sdk.game.gameplayStop(); });
    }
  }

  function tryInit() {
    if (initPromise) return initPromise;
    initPromise = new Promise(function (resolve) {
      const s = safe(function () { return window.CrazyGames && window.CrazyGames.SDK; });
      if (!s) { resolve(false); return; }
      let done = false;
      const finish = function (ok) {
        if (done) return;
        done = true;
        if (ok) {
          const env = safe(function () { return s.environment; });
          if (env !== "disabled") {
            sdk = s;
            sdkReady = true;
            flushGameplay();
          }
        }
        resolve(sdkReady);
      };
      try {
        if (typeof s.init === "function") {
          const p = s.init();
          if (p && typeof p.then === "function") {
            p.then(function () { finish(true); }, function () { finish(false); });
            setTimeout(function () { finish(false); }, 6000);
          } else {
            finish(true);
          }
        } else {
          finish(true);
        }
      } catch (e) {
        finish(false);
      }
    });
    return initPromise;
  }

  function shouldLoadExternalSdk() {
    try {
      const proto = String(location.protocol || "");
      if (proto.indexOf("http") !== 0) return false;
      if (navigator.onLine === false) return false;
      const host = String(location.hostname || "");
      const search = String(location.search || "");
      if (/(^|\.)crazygames\./i.test(host)) return true;
      if (/[?&]cg=1(?:&|$)/i.test(search)) return true;
      return false;
    } catch (e) {
      return false;
    }
  }

  function loadSdk() {
    try {
      // If a CrazyGames SDK (or test mock) is already present on window, init it immediately
      if (window.CrazyGames && window.CrazyGames.SDK) {
        tryInit();
        return;
      }
      if (!shouldLoadExternalSdk()) return;
      const el = document.createElement("script");
      el.src = SDK_URL;
      el.async = true;
      el.onerror = function () { /* silent fallback: local ad preview */ };
      el.onload = function () { tryInit(); };
      (document.head || document.documentElement).appendChild(el);
    } catch (e) { /* ignore */ }
  }

  // ---------- Ad preview overlay (used when the real SDK is unavailable) ----------
  function showPreview(kind, labelText, onFinish) {
    const overlay = document.getElementById("ad-overlay");
    if (!overlay) { setTimeout(onFinish, PREVIEW_MS); return; }
    const label = overlay.querySelector(".ad-kind");
    if (label) label.textContent = kind === "rewarded" ? "REWARDED AD · PREVIEW" : "AD BREAK · PREVIEW";
    const reward = overlay.querySelector(".ad-reward");
    if (reward) {
      reward.textContent = labelText || (kind === "rewarded" ? "Your reward unlocks when the ad ends" : "Resuming your journey shortly");
    }
    const bar = overlay.querySelector(".ad-progress-fill");
    if (bar) { bar.style.transition = "none"; bar.style.width = "0%"; }
    overlay.classList.add("visible");
    overlay.setAttribute("aria-hidden", "false");
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        if (bar) { bar.style.transition = "width " + PREVIEW_MS + "ms linear"; bar.style.width = "100%"; }
      });
    });
    const started = performance.now();
    const tick = function () {
      const left = Math.max(0, PREVIEW_MS - (performance.now() - started));
      const cd = overlay.querySelector(".ad-count");
      if (cd) cd.textContent = (left / 1000).toFixed(1) + "s";
      if (left <= 0) {
        overlay.classList.remove("visible");
        overlay.setAttribute("aria-hidden", "true");
        onFinish();
        return;
      }
      setTimeout(tick, 80);
    };
    tick();
  }

  function beginAd() {
    adActive = true;
    emit("adStart");
  }
  function endAd() {
    adActive = false;
    emit("adEnd");
  }

  function sdkRequestAd(type) {
    return new Promise(function (resolve) {
      let settled = false;
      const settle = function (ok) { if (!settled) { settled = true; resolve({ ok: ok }); } };
      try {
        const p = sdk.ad.requestAd(type, {
          adStarted: function () {},
          adFinished: function () { settle(true); },
          adError: function () { settle(false); }
        });
        if (p && typeof p.then === "function") {
          p.then(function () {}, function () { settle(false); });
        }
      } catch (e) {
        settle(false);
      }
    });
  }

  async function runAd(kind, labelText) {
    if (!sdkReady && window.CrazyGames && window.CrazyGames.SDK) {
      await Promise.race([tryInit(), new Promise(function (r) { setTimeout(r, 1500); })]).catch(function () {});
    }
    beginAd();
    let ok = true;
    try {
      if (sdkReady && sdk && sdk.ad && typeof sdk.ad.requestAd === "function") {
        const res = await sdkRequestAd(kind);
        ok = !!(res && res.ok);
      } else {
        await new Promise(function (r) { showPreview(kind, labelText, r); });
        ok = true;
      }
    } catch (e) {
      ok = false;
    }
    endAd();
    return ok;
  }

  let busy = false;

  const bridge = {
    version: "cg-v3-bridge-2",
    isSdkReady: function () { return sdkReady; },
    isAdActive: function () { return adActive; },
    onAdStart: function (fn) { if (typeof fn === "function") listeners.adStart.push(fn); },
    onAdEnd: function (fn) { if (typeof fn === "function") listeners.adEnd.push(fn); },

    gameplayStart: function () {
      if (desiredGameplay) return;
      desiredGameplay = true;
      flushGameplay();
    },
    gameplayStop: function () {
      if (!desiredGameplay) return;
      desiredGameplay = false;
      flushGameplay();
    },
    happytime: function () {
      if (sdkReady && sdk && sdk.game && typeof sdk.game.happytime === "function") {
        safe(function () { return sdk.game.happytime(); });
      }
    },

    requestRewardedAd: function (onReward, onError, labelText) {
      if (busy) { safe(function () { return onError && onError("busy"); }); return; }
      busy = true;
      runAd("rewarded", labelText).then(function (ok) {
        busy = false;
        if (ok) safe(function () { return onReward && onReward(); });
        else safe(function () { return onError && onError("ad_failed"); });
      }, function () {
        busy = false;
        if (adActive) endAd();
        safe(function () { return onError && onError("ad_failed"); });
      });
    },

    requestMidgameAd: function (onDone, labelText) {
      if (busy) { safe(function () { return onDone && onDone(); }); return; }
      busy = true;
      runAd("midgame", labelText).then(function () {
        busy = false;
        safe(function () { return onDone && onDone(); });
      }, function () {
        busy = false;
        if (adActive) endAd();
        safe(function () { return onDone && onDone(); });
      });
    }
  };

  loadSdk();
  return bridge;
})();
