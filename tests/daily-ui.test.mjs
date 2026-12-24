// The daily puzzle in headless Chromium: open it, solve it with hints, share the result, keep the
// streak across days, and come back to the levels without a full-screen ad.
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
const BASE = `http://127.0.0.1:${server.address().port}/`;

// Sharing goes to the clipboard in this test; the copied text is kept in window.__copied.
const CLIPBOARD = `
  Object.defineProperty(navigator, "share", { value: undefined, configurable: true });
  Object.defineProperty(navigator, "clipboard", { value: { writeText: async (t) => { window.__copied = t; } }, configurable: true });
`;

const browser = await chromium.launch();
let checks = 0;
const ok = (cond, msg) => { assert.ok(cond, msg); checks++; };
const text = (page, sel) => page.textContent(sel);

async function solveWithHints(page) {
  for (let i = 0; i < 200; i++) {
    if (await page.locator("#win.on").count()) return i;
    await page.evaluate(() => { document.querySelector("#toast").textContent = ""; });
    await page.click("#hint");
    await page.waitForFunction(() => document.querySelector("#toast").textContent.length > 0 || document.querySelector("#win.on"), null, { timeout: 5000 });
    if (await page.locator("#win.on").count()) return i;
    const m = (await text(page, "#toast")).match(/Pour tube (\d+) into tube (\d+)/);
    if (!m) throw new Error(`unexpected toast: ${await text(page, "#toast")}`);
    const tubes = page.locator("#board .tube");
    await tubes.nth(Number(m[1]) - 1).click();
    await tubes.nth(Number(m[2]) - 1).click();
    await page.waitForTimeout(480);
  }
  throw new Error("daily puzzle not solved in 200 hints");
}

try {
  const context = await browser.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2 });
  await context.addInitScript(CLIPBOARD);
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));

  // Day 7: open the daily puzzle from level 1.
  await page.goto(`${BASE}?day=7`);
  await page.waitForSelector("#board .tube");
  ok((await text(page, "#levelLabel")) === "Level", "starts on the levels");
  await page.click("#daily");
  ok((await text(page, "#levelLabel")) === "Daily", "daily: label says Daily");
  ok((await text(page, "#level")) === "#7", "daily: shows puzzle number 7");
  ok((await page.getAttribute("#daily", "aria-pressed")) === "true", "daily: button shows it is on");
  ok((await page.locator("#board .tube").count()) >= 9, "daily: 7 to 9 colours plus 2 empty tubes");

  await solveWithHints(page);
  ok((await text(page, "#winH")) === "Daily #7 solved", "daily: solved card");
  ok(await page.locator("#share").isVisible(), "daily: share button shown");
  ok((await text(page, "#winStreak")) === "Daily streak: 1", "daily: streak starts at 1");
  ok((await text(page, "#next")) === "Back to levels", "daily: button goes back to the levels");
  if (process.env.DAILY_SHOT) await page.screenshot({ path: process.env.DAILY_SHOT });

  await page.click("#share");
  await page.waitForFunction(() => typeof window.__copied === "string");
  const copied = await page.evaluate(() => window.__copied);
  ok(copied.includes("Daily #7") && /★/.test(copied) && copied.includes("https://hue-tubes.netlify.app/"), `share text: ${copied}`);
  ok((await text(page, "#toast")) === "Result copied", "share: toast confirms the copy");

  await page.click("#next");
  ok((await text(page, "#levelLabel")) === "Level" && (await text(page, "#level")) === "1", "back on level 1");
  ok(!(await page.locator("#win.on").count()), "the card is closed");

  // Opening the daily puzzle again the same day shows the result instead of a fresh game.
  await page.click("#daily");
  ok((await text(page, "#winH")) === "Daily #7 solved", "same day: the result card comes back");
  await page.click("#next");

  // Day 8 continues the streak; day 10 starts it again.
  await page.goto(`${BASE}?day=8`);
  await page.waitForSelector("#board .tube");
  await page.click("#daily");
  await solveWithHints(page);
  ok((await text(page, "#winStreak")) === "Daily streak: 2", "next day: streak 2");
  await page.goto(`${BASE}?day=10`);
  await page.waitForSelector("#board .tube");
  await page.click("#daily");
  await solveWithHints(page);
  ok((await text(page, "#winStreak")) === "Daily streak: 1", "missed a day: streak back to 1");
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("huetubes:v1")).daily);
  ok(Object.keys(saved.results).sort().join() === "10,7,8" && saved.last === 10, "results saved for days 7, 8 and 10");
  ok(errors.length === 0, `page errors: ${errors.join(" | ")}`);
  await context.close();

  // As the Android app with a fake ad plugin: leaving the daily puzzle never shows a full-screen ad.
  const android = await browser.newContext({ viewport: { width: 412, height: 915 } });
  await android.addInitScript(CLIPBOARD + `
    window.__adCalls = [];
    const listeners = {};
    const call = (n) => window.__adCalls.push(n);
    const info = { status: "OBTAINED", isConsentFormAvailable: false, canRequestAds: true, privacyOptionsRequirementStatus: "NOT_REQUIRED" };
    const plugin = {
      requestConsentInfo: async () => (call("requestConsentInfo"), { ...info }), showConsentForm: async () => ({ ...info }),
      initialize: async () => call("initialize"),
      addListener: async (ev, fn) => { (listeners[ev] = listeners[ev] || []).push(fn); return { remove: async () => {} }; },
      showBanner: async () => call("showBanner"), removeBanner: async () => call("removeBanner"),
      prepareRewardVideoAd: async () => call("prepareRewardVideoAd"),
      showRewardVideoAd: async () => { call("showRewardVideoAd"); setTimeout(() => (listeners.onRewardedVideoAdDismissed || []).forEach((f) => f()), 30); return { type: "hint", amount: 1 }; },
      prepareInterstitial: async () => call("prepareInterstitial"),
      showInterstitial: async () => { call("showInterstitial"); setTimeout(() => (listeners.interstitialAdDismissed || []).forEach((f) => f()), 30); },
      showPrivacyOptionsForm: async () => call("showPrivacyOptionsForm"),
    };
    window.Capacitor = { isNativePlatform: () => true, getPlatform: () => "android", registerPlugin: (n) => (n === "AdMob" ? plugin : null) };
    localStorage.setItem("huetubes:v1", JSON.stringify({ level: 20 }));
  `);
  const ap = await android.newPage();
  await ap.goto(`${BASE}?day=30`);
  await ap.waitForSelector("#board .tube");
  await ap.click("#daily");
  await solveWithHints(ap);
  await ap.click("#next");
  await ap.waitForTimeout(300);
  const calls = await ap.evaluate(() => window.__adCalls);
  ok(!calls.includes("showInterstitial"), `android: no full-screen ad after the daily puzzle (${calls.join(",")})`);
  ok((await text(ap, "#level")) === "20", "android: back on level 20");
  await android.close();
} finally {
  await browser.close();
  server.close();
}
console.log(`${checks}/${checks} daily puzzle checks passed`);
