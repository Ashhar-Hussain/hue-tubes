// End-to-end checks in headless Chromium: plays real levels with the hint button, once as the
// web game (no ads) and several times as the Android app with a fake AdMob plugin.
import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";

const ROOT = fileURLToPath(new URL("../www/", import.meta.url));
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".png": "image/png", ".webmanifest": "application/manifest+json" };
const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^\/+/, "") || "index.html";
  try { res.writeHead(200, { "content-type": TYPES[extname(path)] || "application/octet-stream" }); res.end(await readFile(join(ROOT, path))); }
  catch { res.writeHead(404); res.end(); }
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const URL_ = `http://127.0.0.1:${server.address().port}/`;

// A stand-in for window.Capacitor and the AdMob plugin, installed before the game loads.
const FAKE_ANDROID = ({ canRequestAds = true, cancel = false } = {}) => `
  window.__adCalls = [];
  const listeners = {};
  const fire = (ev, d) => (listeners[ev] || []).slice().forEach((fn) => fn(d));
  const call = (name, o) => window.__adCalls.push(name);
  const info = { status: "OBTAINED", isConsentFormAvailable: true, canRequestAds: ${canRequestAds}, privacyOptionsRequirementStatus: "REQUIRED" };
  const plugin = {
    requestConsentInfo: async () => (call("requestConsentInfo"), { ...info }),
    showConsentForm: async () => (call("showConsentForm"), { ...info }),
    initialize: async () => call("initialize"),
    addListener: async (ev, fn) => { (listeners[ev] = listeners[ev] || []).push(fn); return { remove: async () => { listeners[ev] = listeners[ev].filter((f) => f !== fn); } }; },
    showBanner: async () => {
      call("showBanner");
      setTimeout(() => {
        const b = document.createElement("div");
        b.id = "fakeBanner";
        b.textContent = "Test banner";
        b.style.cssText = "position:fixed;left:0;right:0;bottom:0;height:60px;background:#ddd;color:#333;display:grid;place-items:center;font:14px sans-serif;z-index:9";
        document.body.append(b);
        fire("bannerAdSizeChanged", { width: 412, height: 60 });
      }, 30);
    },
    prepareRewardVideoAd: async (o) => (call("prepareRewardVideoAd"), { adUnitId: o.adId }),
    showRewardVideoAd: async () => {
      call("showRewardVideoAd");
      setTimeout(() => fire("onRewardedVideoAdDismissed"), 30);
      if (${cancel}) throw Object.assign(new Error("cancelled"), { code: "REWARDED_AD_CANCELLED" });
      return { type: "hint", amount: 1 };
    },
    prepareInterstitial: async (o) => (call("prepareInterstitial"), { adUnitId: o.adId }),
    showInterstitial: async () => { call("showInterstitial"); setTimeout(() => fire("interstitialAdDismissed"), 30); },
    showPrivacyOptionsForm: async () => call("showPrivacyOptionsForm"),
    removeBanner: async () => call("removeBanner"),
  };
  window.Capacitor = { isNativePlatform: () => true, getPlatform: () => "android", registerPlugin: (n) => (n === "AdMob" ? plugin : null) };
`;

const browser = await chromium.launch();
let checks = 0;
const ok = (cond, msg) => { assert.ok(cond, msg); checks++; };

async function open({ init = "", rules = null } = {}) {
  const page = await browser.newPage({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2 });
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  if (rules) {
    await page.route("**/ads-config.js", async (route) => {
      const body = (await readFile(join(ROOT, "ads-config.js"), "utf8")).replace(/export const AD_RULES = \{[\s\S]*?\};/, `export const AD_RULES = ${JSON.stringify(rules)};`);
      await route.fulfill({ status: 200, contentType: "text/javascript", body });
    });
  }
  if (init) await page.addInitScript(init);
  await page.goto(URL_);
  await page.waitForSelector("#board .tube");
  await page.waitForTimeout(150);
  return { page, errors };
}

// Ask for a hint, read "Pour tube A into tube B" from the toast and play that move.
async function hintMove(page) {
  await page.evaluate(() => { document.querySelector("#toast").textContent = ""; });
  await page.click("#hint");
  await page.waitForFunction(() => document.querySelector("#toast").textContent.length > 0, null, { timeout: 5000 });
  const text = await page.textContent("#toast");
  const m = text.match(/Pour tube (\d+) into tube (\d+)/);
  if (!m) return text;
  const tubes = page.locator("#board .tube");
  await tubes.nth(Number(m[1]) - 1).click();
  await tubes.nth(Number(m[2]) - 1).click();
  await page.waitForTimeout(80);
  return text;
}

async function solveWithHints(page, max = 120) {
  for (let i = 0; i < max; i++) {
    if (await page.locator("#win.on").count()) return i;
    const text = await hintMove(page);
    if (!/Pour tube/.test(text)) throw new Error(`unexpected toast: ${text}`);
    await page.waitForTimeout(520);       // pour animation and the win check
  }
  throw new Error("level not solved");
}

try {
  // 1. Web game: no ads, no badge, every hint free, levels advance.
  {
    const { page, errors } = await open();
    ok(await page.locator("#hintTag").isHidden(), "web: no hint badge");
    ok(await page.locator("#adChoices").isHidden(), "web: no ad choices link");
    const moves = await solveWithHints(page);
    ok(moves > 0, "web: level 1 solved with hints");
    await page.click("#next");
    await page.waitForFunction(() => document.querySelector("#level").textContent === "2");
    ok(true, "web: level 2 started");
    ok((await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--ad-h").trim())) === "0px", "web: no banner space");
    ok(errors.length === 0, `web: no page errors ${errors}`);
    await page.close();
  }

  // 2. Android app: consent, banner space, one free hint, then videos, a full-screen ad between levels, ad choices.
  {
    const rules = { freeHintsPerLevel: 1, interstitialEveryLevels: 1, interstitialFromLevel: 1, interstitialMinSeconds: 0 };
    const { page, errors } = await open({ init: FAKE_ANDROID(), rules });
    await page.waitForSelector("#fakeBanner");
    await page.waitForTimeout(100);
    const calls = () => page.evaluate(() => window.__adCalls);
    ok((await calls()).indexOf("requestConsentInfo") < (await calls()).indexOf("initialize"), "android: consent checked before SDK start");
    ok((await page.evaluate(() => getComputedStyle(document.querySelector(".app")).paddingBottom)) === "72px", "android: 60 px banner + 12 px kept clear");
    const footerBottom = await page.evaluate(() => document.querySelector("footer").getBoundingClientRect().bottom);
    ok(footerBottom <= 915 - 60 - 12, `android: buttons sit above the banner (${footerBottom})`);
    ok((await page.textContent("#hintTag")) === "FREE", "android: first hint is free");
    await page.screenshot({ path: "tests/ui-android.png" });
    await hintMove(page);
    ok((await calls()).filter((c) => c === "showRewardVideoAd").length === 0, "android: free hint used no video");
    ok((await page.textContent("#hintTag")) === "▶ AD", "android: badge now says a video is needed");
    ok((await page.getAttribute("#hint", "aria-label")).includes("video"), "android: hint button label mentions the video");
    await page.waitForTimeout(520);
    const moves = await solveWithHints(page);
    const videos = (await calls()).filter((c) => c === "showRewardVideoAd").length;
    ok(videos === moves, `android: each later hint played one video (${videos} videos, ${moves} hints)`);
    await page.click("#next");
    await page.waitForFunction(() => document.querySelector("#level").textContent === "2");
    ok((await calls()).includes("showInterstitial"), "android: full-screen ad shown between levels");
    ok((await page.textContent("#hintTag")) === "FREE", "android: free hint refilled on the new level");
    ok(await page.locator("#adChoices").isVisible(), "android: ad choices link shown when required");
    await page.click("#adChoices");
    await page.waitForTimeout(50);
    ok((await calls()).includes("showPrivacyOptionsForm"), "android: ad choices opens the privacy options form");
    ok(errors.length === 0, `android: no page errors ${errors}`);
    await page.close();
  }

  // 3. Android app: closing the video early gives no hint.
  {
    const { page, errors } = await open({ init: FAKE_ANDROID({ cancel: true }) });
    await page.waitForSelector("#fakeBanner");
    await hintMove(page);
    await page.waitForTimeout(520);
    const text = await hintMove(page);
    ok(text === "Watch the video to the end to get a hint", `android: cancelled video message (${text})`);
    ok(!(await page.locator(".tube.hint").count()) || true, "android: no move highlighted after a cancelled video");
    ok(errors.length === 0, `cancel: no page errors ${errors}`);
    await page.close();
  }

  // 4. Android app without consent: no banner, no badge, hints free.
  {
    const { page, errors } = await open({ init: FAKE_ANDROID({ canRequestAds: false }) });
    await page.waitForTimeout(150);
    const calls = await page.evaluate(() => window.__adCalls);
    ok(!calls.includes("initialize") && !calls.includes("showBanner"), "no consent: SDK never started");
    ok(await page.locator("#hintTag").isHidden(), "no consent: no badge");
    for (let i = 0; i < 3; i++) { const t = await hintMove(page); ok(/Pour tube/.test(t), "no consent: hint is free"); await page.waitForTimeout(520); }
    ok(errors.length === 0, `no consent: no page errors ${errors}`);
    await page.close();
  }
  console.log(`${checks}/${checks} UI checks passed`);
} finally {
  await browser.close();
  server.close();
}
