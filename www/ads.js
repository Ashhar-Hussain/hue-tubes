// Ads for the Android app: a banner, rewarded videos for extra hints, and an occasional
// full-screen ad between levels. Google's consent form (UMP) runs first where the law needs it.
// On the web, or if anything fails, ads stay off and every hint is free, so the game always works.
import { AD_UNITS, AD_RULES, TEST_PREFIX } from "./ads-config.js";
import { createCrazyGamesAds } from "./portal-ads.js";

// Event names used by @capacitor-community/admob 9.
const EV = {
  bannerSize: "bannerAdSizeChanged",
  rewardDismissed: "onRewardedVideoAdDismissed",
  interstitialDismissed: "interstitialAdDismissed",
};

export function createAds({
  cap = globalThis.Capacitor,
  units = AD_UNITS,
  rules = AD_RULES,
  now = () => Date.now(),
  timeouts = { load: 8000, close: 120000 },
  log = () => {},
} = {}) {
  const native = !!(cap && cap.isNativePlatform && cap.isNativePlatform() && cap.getPlatform && cap.getPlatform() === "android");
  const admob = native ? cap.registerPlugin("AdMob") : null;
  const isTest = (id) => id.startsWith(TEST_PREFIX);
  const state = {
    enabled: false, privacyOptions: false, bannerHeight: 0, busy: false,
    level: 0, freeHints: rules.freeHintsPerLevel, solvedSinceAd: 0, lastFullScreen: -Infinity,
    rewardedReady: false, interstitialReady: false, listening: false,
  };
  const subs = new Set();
  const snapshot = () => ({
    native, enabled: state.enabled, privacyOptions: state.privacyOptions,
    bannerHeight: state.bannerHeight, freeHints: state.freeHints, busy: state.busy,
  });
  const emit = () => subs.forEach((fn) => { try { fn(snapshot()); } catch (e) { log("listener failed", e); } });

  const withTimeout = (p, ms) => new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error("timeout")), ms);
    p.then((v) => { clearTimeout(t); resolve(v); }, (e) => { clearTimeout(t); reject(e); });
  });

  // Resolves when the plugin fires `event` once, or after `ms`, so a lost event never blocks the game.
  function once(event, ms) {
    let handle = null, done = false, timer;
    return new Promise((resolve) => {
      const finish = () => {
        if (done) return;
        done = true; clearTimeout(timer);
        if (handle) handle.remove();
        resolve();
      };
      timer = setTimeout(finish, ms);
      Promise.resolve(admob.addListener(event, finish)).then((h) => { handle = h; if (done) h.remove(); }, () => {});
    });
  }

  let rewardedLoading = null, interstitialLoading = null;
  function loadRewarded() {
    if (state.rewardedReady) return Promise.resolve();
    if (!rewardedLoading) {
      rewardedLoading = Promise.resolve(admob.prepareRewardVideoAd({ adId: units.rewarded, isTesting: isTest(units.rewarded) }))
        .then(() => { state.rewardedReady = true; })
        .finally(() => { rewardedLoading = null; });
    }
    return rewardedLoading;
  }
  function preloadRewarded() {
    if (state.enabled) loadRewarded().catch((e) => log("rewarded ad did not load", e));
  }
  function preloadInterstitial() {
    if (!state.enabled || !rules.interstitialEveryLevels || state.interstitialReady || interstitialLoading) return;
    interstitialLoading = Promise.resolve(admob.prepareInterstitial({ adId: units.interstitial, isTesting: isTest(units.interstitial) }))
      .then(() => { state.interstitialReady = true; }, (e) => log("interstitial did not load", e))
      .finally(() => { interstitialLoading = null; });
  }

  // Consent first (EEA, UK and other regions where it is required), then the SDK, then the banner.
  async function init() {
    if (!native) return snapshot();
    try {
      let info = await admob.requestConsentInfo();
      if (info.status === "REQUIRED" && info.isConsentFormAvailable) info = await admob.showConsentForm();
      state.privacyOptions = info.privacyOptionsRequirementStatus === "REQUIRED";
      if (!info.canRequestAds) return snapshot();
      await admob.initialize({ maxAdContentRating: "ParentalGuidance" });
      state.enabled = true;
      if (!state.listening) {
        state.listening = true;
        await admob.addListener(EV.bannerSize, (size) => {
          state.bannerHeight = Math.max(0, Math.round((size && size.height) || 0));
          emit();
        });
      }
      await admob.showBanner({ adId: units.banner, adSize: "ADAPTIVE_BANNER", position: "BOTTOM_CENTER", margin: 0, isTesting: isTest(units.banner) });
    } catch (e) {
      log("ads setup failed", e);
    } finally {
      preloadRewarded();
      preloadInterstitial();
      emit();
    }
    return snapshot();
  }

  function onLevel(level) {
    if (level === state.level) return;   // restarting a level does not refill its free hints
    state.level = level;
    state.freeHints = rules.freeHintsPerLevel;
    emit();
  }

  // Decides whether a hint may be shown. Returns { ok, via } where via is "free", "ad" or
  // "fallback" (no video could be shown, so the hint is free), or { ok: false, reason }.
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
      try {
        await withTimeout(loadRewarded(), timeouts.load);
      } catch (e) {
        log("no rewarded ad to show", e);
        return { ok: true, via: "fallback" };
      }
      state.rewardedReady = false;
      const closed = once(EV.rewardDismissed, timeouts.close);
      try {
        await admob.showRewardVideoAd();          // resolves when the reward is earned
      } catch (e) {
        if (e && e.code === "REWARDED_AD_CANCELLED") {
          state.lastFullScreen = now();
          return { ok: false, reason: "cancelled" };
        }
        log("rewarded ad did not show", e);
        return { ok: true, via: "fallback" };
      }
      await closed;                               // wait until the player closes the video
      state.lastFullScreen = now();
      return { ok: true, via: "ad" };
    } finally {
      state.busy = false;
      preloadRewarded();
      emit();
    }
  }

  // Called when the player moves on from a solved level. Shows a full-screen ad at most every
  // few levels, never early in the game and never soon after another full-screen ad.
  async function betweenLevels(solvedLevel) {
    if (!state.enabled || !rules.interstitialEveryLevels) return false;
    state.solvedSinceAd++;
    const due = solvedLevel >= rules.interstitialFromLevel
      && state.solvedSinceAd >= rules.interstitialEveryLevels
      && now() - state.lastFullScreen >= rules.interstitialMinSeconds * 1000;
    if (!due) return false;
    if (!state.interstitialReady) { preloadInterstitial(); return false; }
    state.interstitialReady = false;
    const closed = once(EV.interstitialDismissed, timeouts.close);
    try {
      await admob.showInterstitial();
      await closed;
      state.solvedSinceAd = 0;
      state.lastFullScreen = now();
      return true;
    } catch (e) {
      log("interstitial did not show", e);
      return false;
    } finally {
      preloadInterstitial();
    }
  }

  // Lets players change their consent at any time (required where the consent form applies).
  async function showPrivacyOptions() {
    if (!native) return;
    try {
      await admob.showPrivacyOptionsForm();
      const info = await admob.requestConsentInfo();
      state.privacyOptions = info.privacyOptionsRequirementStatus === "REQUIRED";
      if (!info.canRequestAds && state.enabled) {
        state.enabled = false;
        state.bannerHeight = 0;
        state.rewardedReady = state.interstitialReady = false;
        await Promise.resolve(admob.removeBanner()).catch(() => {});
      } else if (info.canRequestAds && !state.enabled) {
        await init();
      }
    } catch (e) {
      log("privacy options failed", e);
    } finally {
      emit();
    }
  }

  return {
    init, onLevel, requestHint, betweenLevels, showPrivacyOptions, snapshot,
    subscribe(fn) { subs.add(fn); return () => subs.delete(fn); },
  };
}

// The CrazyGames build sets HUE_PORTAL before the game starts and loads the CrazyGames SDK;
// every other web build (this site, itch.io) has no ads, and the Android app uses AdMob.
export default function setupAds() {
  const log = (...args) => console.warn("[ads]", ...args);
  const cg = globalThis.CrazyGames && globalThis.CrazyGames.SDK;
  if (globalThis.HUE_PORTAL === "crazygames" && cg) return createCrazyGamesAds({ sdk: cg, log });
  return createAds({ cap: globalThis.Capacitor, log });
}
