// Ads and game events for the CrazyGames web build, through the CrazyGames HTML5 SDK v3.
// The same player-friendly rules as the Android app: free hints first, a rewarded video only when
// the player asks for another hint, and a midgame ad between levels at most every few levels
// (CrazyGames adds its own pacing on top). If an ad cannot be shown, the hint is free instead.
import { AD_RULES } from "./ads-config.js";

export function createCrazyGamesAds({ sdk, rules = AD_RULES, now = () => Date.now(), log = () => {} } = {}) {
  const state = {
    enabled: false, busy: false, adPlaying: false, level: 0,
    freeHints: rules.freeHintsPerLevel, solvedSinceAd: 0, lastFullScreen: -Infinity,
  };
  const subs = new Set();
  const snapshot = () => ({
    native: false, portal: "crazygames", enabled: state.enabled, privacyOptions: false,
    bannerHeight: 0, freeHints: state.freeHints, busy: state.busy, adPlaying: state.adPlaying,
  });
  const emit = () => subs.forEach((fn) => { try { fn(snapshot()); } catch (e) { log("listener failed", e); } });
  const game = (method) => {
    try { if (sdk && sdk.game && typeof sdk.game[method] === "function") sdk.game[method](); } catch (e) { log(method, e); }
  };

  // Resolves "finished" or "error"; the game is paused and muted while the ad plays.
  function showAd(type) {
    return new Promise((resolve) => {
      let settled = false;
      const end = (result) => {
        if (settled) return;
        settled = true;
        state.adPlaying = false;
        emit();
        resolve(result);
      };
      try {
        sdk.ad.requestAd(type, {
          adStarted: () => { state.adPlaying = true; game("gameplayStop"); emit(); },
          adFinished: () => end("finished"),
          adError: (error) => { log(`${type} ad not shown`, error); end("error"); },   // also when unfilled
        });
      } catch (e) {
        log("requestAd failed", e);
        end("error");
      }
    });
  }

  async function init() {
    if (!sdk) return snapshot();
    try {
      await sdk.init();
      state.enabled = sdk.environment !== "disabled";
      if (state.enabled && state.level) game("gameplayStart");
    } catch (e) {
      log("CrazyGames SDK did not start", e);
    }
    emit();
    return snapshot();
  }

  function onLevel(level) {
    if (level !== state.level) {          // restarting a level does not refill its free hints
      state.level = level;
      state.freeHints = rules.freeHintsPerLevel;
    }
    if (state.enabled) game("gameplayStart");
    emit();
  }

  function levelSolved(level, stars) {
    if (!state.enabled) return;
    game("gameplayStop");
    if (stars === 3) game("happytime");
  }

  async function requestHint() {
    if (!state.enabled) return { ok: true, via: "free" };
    if (state.freeHints > 0) {
      state.freeHints--;
      emit();
      return { ok: true, via: "free" };
    }
    if (state.busy) return { ok: false, reason: "busy" };
    state.busy = true;
    emit();
    try {
      const result = await showAd("rewarded");
      state.lastFullScreen = now();
      return result === "finished" ? { ok: true, via: "ad" } : { ok: true, via: "fallback" };
    } finally {
      state.busy = false;
      game("gameplayStart");
      emit();
    }
  }

  async function betweenLevels(solvedLevel) {
    if (!state.enabled || !rules.interstitialEveryLevels) return false;
    state.solvedSinceAd++;
    const due = solvedLevel >= rules.interstitialFromLevel
      && state.solvedSinceAd >= rules.interstitialEveryLevels
      && now() - state.lastFullScreen >= rules.interstitialMinSeconds * 1000;
    if (!due) return false;
    const result = await showAd("midgame");
    if (result !== "finished") return false;
    state.solvedSinceAd = 0;
    state.lastFullScreen = now();
    return true;
  }

  return {
    init, onLevel, levelSolved, requestHint, betweenLevels, snapshot,
    showPrivacyOptions: async () => {},   // CrazyGames runs its own consent and privacy settings
    subscribe(fn) { subs.add(fn); return () => subs.delete(fn); },
  };
}
