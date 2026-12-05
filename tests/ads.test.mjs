// Tests for www/ads.js with a fake AdMob plugin: consent, banner, rewarded hints and ad pacing.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createAds } from "../www/ads.js";
import { AD_UNITS, AD_RULES } from "../www/ads-config.js";

const tick = (ms = 0) => new Promise((r) => setTimeout(r, ms));
const FAST = { load: 50, close: 200 };

function fakeAndroid(opts = {}) {
  const cfg = {
    consent: { status: "NOT_REQUIRED", isConsentFormAvailable: false, canRequestAds: true, privacyOptionsRequirementStatus: "NOT_REQUIRED" },
    afterForm: { status: "OBTAINED", isConsentFormAvailable: true, canRequestAds: true, privacyOptionsRequirementStatus: "REQUIRED" },
    afterPrivacy: null,
    initFails: false,
    rewardLoad: "ok",      // ok | fail | hang
    rewardShow: "reward",  // reward | cancel | fail
    ...opts,
  };
  const listeners = new Map();
  const calls = [];
  const fire = (ev, data) => [...(listeners.get(ev) || [])].forEach((fn) => fn(data));
  const plugin = {
    async requestConsentInfo() { calls.push("requestConsentInfo"); return { ...cfg.consent }; },
    async showConsentForm() { calls.push("showConsentForm"); return { ...cfg.afterForm }; },
    async initialize(o) { calls.push(["initialize", o]); if (cfg.initFails) throw new Error("init failed"); },
    async addListener(ev, fn) {
      if (!listeners.has(ev)) listeners.set(ev, new Set());
      listeners.get(ev).add(fn);
      return { remove: async () => { listeners.get(ev).delete(fn); } };
    },
    async showBanner(o) { calls.push(["showBanner", o]); setTimeout(() => fire("bannerAdSizeChanged", { width: 360, height: 57.4 }), 1); },
    async removeBanner() { calls.push("removeBanner"); fire("bannerAdSizeChanged", { width: 0, height: 0 }); },
    async prepareRewardVideoAd(o) {
      calls.push(["prepareRewardVideoAd", o]);
      if (cfg.rewardLoad === "fail") throw Object.assign(new Error("No fill"), { code: "3" });
      if (cfg.rewardLoad === "hang") return new Promise(() => {});
      return { adUnitId: o.adId };
    },
    async showRewardVideoAd() {
      calls.push("showRewardVideoAd");
      if (cfg.rewardShow === "fail") throw Object.assign(new Error("show failed"), { code: "REWARDED_AD_SHOW_FAILED" });
      setTimeout(() => fire("onRewardedVideoAdDismissed"), 5);
      if (cfg.rewardShow === "cancel") throw Object.assign(new Error("Rewarded ad dismissed before earning a reward."), { code: "REWARDED_AD_CANCELLED" });
      return { type: "hint", amount: 1 };
    },
    async prepareInterstitial(o) { calls.push(["prepareInterstitial", o]); return { adUnitId: o.adId }; },
    async showInterstitial() { calls.push("showInterstitial"); setTimeout(() => fire("interstitialAdDismissed"), 5); },
    async showPrivacyOptionsForm() { calls.push("showPrivacyOptionsForm"); if (cfg.afterPrivacy) cfg.consent = { ...cfg.afterPrivacy }; },
  };
  const cap = { isNativePlatform: () => true, getPlatform: () => "android", registerPlugin: (name) => { assert.equal(name, "AdMob"); return plugin; } };
  const count = (name) => calls.filter((c) => (Array.isArray(c) ? c[0] : c) === name).length;
  const listenerCount = (ev) => (listeners.get(ev) || new Set()).size;
  return { cap, cfg, calls, count, listenerCount, fire };
}

test("web: no ads, every hint is free, no full-screen ads", async () => {
  const ads = createAds({ cap: undefined });
  const s = await ads.init();
  assert.equal(s.native, false);
  assert.equal(s.enabled, false);
  ads.onLevel(1);
  for (let i = 0; i < 5; i++) assert.deepEqual(await ads.requestHint(), { ok: true, via: "free" });
  assert.equal(await ads.betweenLevels(20), false);
});

test("iOS or a desktop Capacitor shell is treated like the web", async () => {
  const cap = { isNativePlatform: () => true, getPlatform: () => "ios", registerPlugin: () => { throw new Error("must not register"); } };
  const s = await createAds({ cap }).init();
  assert.equal(s.enabled, false);
});

test("android: consent not required, SDK starts with a content cap, test banner is shown and its height reported", async () => {
  const f = fakeAndroid();
  const ads = createAds({ cap: f.cap, timeouts: FAST });
  const seen = [];
  ads.subscribe((s) => seen.push(s.bannerHeight));
  const s = await ads.init();
  assert.equal(s.enabled, true);
  assert.deepEqual(f.calls.find((c) => c[0] === "initialize")[1], { maxAdContentRating: "ParentalGuidance" });
  const banner = f.calls.find((c) => c[0] === "showBanner")[1];
  assert.equal(banner.adId, AD_UNITS.banner);
  assert.equal(banner.isTesting, true);
  assert.equal(banner.position, "BOTTOM_CENTER");
  assert.equal(banner.adSize, "ADAPTIVE_BANNER");
  await tick(5);
  assert.equal(ads.snapshot().bannerHeight, 57);
  assert.ok(seen.includes(57));
  assert.equal(f.count("prepareRewardVideoAd"), 1, "rewarded ad preloaded");
  assert.equal(f.count("prepareInterstitial"), 1, "interstitial preloaded");
  assert.equal(f.count("showConsentForm"), 0);
});

test("android: consent required, form shown first, and the privacy options link is offered", async () => {
  const f = fakeAndroid({ consent: { status: "REQUIRED", isConsentFormAvailable: true, canRequestAds: false, privacyOptionsRequirementStatus: "REQUIRED" } });
  const ads = createAds({ cap: f.cap, timeouts: FAST });
  const s = await ads.init();
  assert.equal(f.calls.indexOf("showConsentForm") < f.calls.findIndex((c) => c[0] === "initialize"), true, "consent before SDK start");
  assert.equal(s.enabled, true);
  assert.equal(s.privacyOptions, true);
});

test("android: no consent means no ads at all, and hints stay free", async () => {
  const f = fakeAndroid({
    consent: { status: "REQUIRED", isConsentFormAvailable: true, canRequestAds: false, privacyOptionsRequirementStatus: "REQUIRED" },
    afterForm: { status: "REQUIRED", isConsentFormAvailable: true, canRequestAds: false, privacyOptionsRequirementStatus: "REQUIRED" },
  });
  const ads = createAds({ cap: f.cap, timeouts: FAST });
  const s = await ads.init();
  assert.equal(s.enabled, false);
  assert.equal(f.count("initialize"), 0);
  assert.equal(f.count("showBanner"), 0);
  ads.onLevel(3);
  assert.deepEqual(await ads.requestHint(), { ok: true, via: "free" });
  assert.deepEqual(await ads.requestHint(), { ok: true, via: "free" });
  assert.equal(f.count("showRewardVideoAd"), 0);
});

test("android: SDK start failure leaves the game ad-free", async () => {
  const f = fakeAndroid({ initFails: true });
  const ads = createAds({ cap: f.cap, timeouts: FAST });
  const s = await ads.init();
  assert.equal(s.enabled, false);
  assert.deepEqual(await ads.requestHint(), { ok: true, via: "free" });
});

test("hints: one free per level, then a rewarded video; restarting does not refill, a new level does", async () => {
  const f = fakeAndroid();
  const ads = createAds({ cap: f.cap, timeouts: FAST });
  await ads.init();
  ads.onLevel(5);
  assert.equal(ads.snapshot().freeHints, AD_RULES.freeHintsPerLevel);
  assert.deepEqual(await ads.requestHint(), { ok: true, via: "free" });
  assert.equal(ads.snapshot().freeHints, 0);
  assert.deepEqual(await ads.requestHint(), { ok: true, via: "ad" });
  assert.equal(f.count("showRewardVideoAd"), 1);
  await tick(1);
  assert.equal(f.count("prepareRewardVideoAd"), 2, "next video preloaded after one is used");
  assert.equal(f.listenerCount("onRewardedVideoAdDismissed"), 0, "no listener left behind");
  ads.onLevel(5);                        // restart of the same level
  assert.equal(ads.snapshot().freeHints, 0);
  ads.onLevel(6);
  assert.equal(ads.snapshot().freeHints, 1);
});

test("hints: closing the video early gives no hint", async () => {
  const f = fakeAndroid({ rewardShow: "cancel" });
  const ads = createAds({ cap: f.cap, timeouts: FAST });
  await ads.init();
  ads.onLevel(2);
  await ads.requestHint();
  assert.deepEqual(await ads.requestHint(), { ok: false, reason: "cancelled" });
  assert.equal(ads.snapshot().busy, false);
});

test("hints: if no video can load or show, the hint is free instead of blocked", async () => {
  for (const opts of [{ rewardLoad: "fail" }, { rewardLoad: "hang" }, { rewardShow: "fail" }]) {
    const f = fakeAndroid(opts);
    const ads = createAds({ cap: f.cap, timeouts: FAST });
    await ads.init();
    ads.onLevel(2);
    await ads.requestHint();
    const t0 = Date.now();
    assert.deepEqual(await ads.requestHint(), { ok: true, via: "fallback" }, JSON.stringify(opts));
    assert.ok(Date.now() - t0 < 1000, "never waits long");
  }
});

test("hints: a second tap while a video is loading is ignored", async () => {
  const f = fakeAndroid({ rewardLoad: "hang" });
  const ads = createAds({ cap: f.cap, timeouts: { load: 100, close: 200 } });
  await ads.init();
  ads.onLevel(2);
  await ads.requestHint();
  const first = ads.requestHint();
  assert.deepEqual(await ads.requestHint(), { ok: false, reason: "busy" });
  assert.deepEqual(await first, { ok: true, via: "fallback" });
});

test("full-screen ads: not before level 8, then every 3 levels, at least 150 s apart", async () => {
  let t = 1_000_000;
  const f = fakeAndroid();
  const ads = createAds({ cap: f.cap, timeouts: FAST, now: () => t });
  await ads.init();
  await tick(1);
  const shown = [];
  for (let level = 1; level <= 20; level++) {
    t += 40_000;                          // 40 s per level
    if (await ads.betweenLevels(level)) shown.push(level);
    await tick(1);
  }
  assert.equal(shown[0], 8, `first at level 8, got ${shown}`);
  for (let i = 1; i < shown.length; i++) {
    assert.ok(shown[i] - shown[i - 1] >= AD_RULES.interstitialEveryLevels, `spacing ${shown}`);
    assert.ok((shown[i] - shown[i - 1]) * 40 >= AD_RULES.interstitialMinSeconds, `time gap ${shown}`);
  }
  assert.ok(shown.length >= 3, `${shown}`);
  assert.equal(f.listenerCount("interstitialAdDismissed"), 0);
});

test("full-screen ads: a rewarded video counts, so no full-screen ad follows right after it", async () => {
  let t = 5_000_000;
  const f = fakeAndroid();
  const ads = createAds({ cap: f.cap, timeouts: FAST, now: () => t });
  await ads.init();
  await tick(1);
  for (let level = 1; level <= 8; level++) await ads.betweenLevels(level);   // level 8 shows one
  t += 1_000_000;
  for (let level = 9; level <= 10; level++) assert.equal(await ads.betweenLevels(level), false);
  ads.onLevel(11);
  await ads.requestHint();
  assert.deepEqual(await ads.requestHint(), { ok: true, via: "ad" });
  await tick(1);
  assert.equal(await ads.betweenLevels(11), false, "3 levels done, but too soon after the video");
  t += 151_000;
  assert.equal(await ads.betweenLevels(12), true);
});

test("privacy options: withdrawing consent removes the banner and turns ads off", async () => {
  const f = fakeAndroid({ afterPrivacy: { status: "REQUIRED", isConsentFormAvailable: true, canRequestAds: false, privacyOptionsRequirementStatus: "REQUIRED" } });
  const ads = createAds({ cap: f.cap, timeouts: FAST });
  await ads.init();
  await tick(5);
  assert.equal(ads.snapshot().bannerHeight, 57);
  await ads.showPrivacyOptions();
  const s = ads.snapshot();
  assert.equal(s.enabled, false);
  assert.equal(s.bannerHeight, 0);
  assert.equal(f.count("removeBanner"), 1);
  assert.deepEqual(await ads.requestHint(), { ok: true, via: "free" });
});

test("privacy options: giving consent later starts ads without a second banner listener", async () => {
  const f = fakeAndroid({
    consent: { status: "REQUIRED", isConsentFormAvailable: true, canRequestAds: false, privacyOptionsRequirementStatus: "REQUIRED" },
    afterForm: { status: "REQUIRED", isConsentFormAvailable: true, canRequestAds: false, privacyOptionsRequirementStatus: "REQUIRED" },
    afterPrivacy: { status: "OBTAINED", isConsentFormAvailable: true, canRequestAds: true, privacyOptionsRequirementStatus: "REQUIRED" },
  });
  const ads = createAds({ cap: f.cap, timeouts: FAST });
  await ads.init();
  assert.equal(ads.snapshot().enabled, false);
  await ads.showPrivacyOptions();
  assert.equal(ads.snapshot().enabled, true);
  assert.equal(f.listenerCount("bannerAdSizeChanged"), 1);
  await ads.showPrivacyOptions();
  assert.equal(f.listenerCount("bannerAdSizeChanged"), 1);
});

test("release guard: ad unit IDs are Google test IDs until replaced", () => {
  for (const id of Object.values(AD_UNITS)) assert.match(id, /^ca-app-pub-\d{16}\/\d{10}$/);
});
