// Store screenshots (1082 x 1922, 9:16) of the current game screen, made with headless Chromium.
// Run from the repository root:  node tools/make_screenshots.mjs
import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../www/", import.meta.url));
const OUT = fileURLToPath(new URL("../store/", import.meta.url));
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".png": "image/png" };
const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^\/+/, "") || "index.html";
  try { res.writeHead(200, { "content-type": TYPES[extname(path)] || "application/octet-stream" }); res.end(await readFile(join(ROOT, path))); }
  catch { res.writeHead(404); res.end(); }
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));

// The Android app's hint badge, without any ad on screen.
const APP = `
  const plugin = new Proxy({}, { get: (_, name) => async () => (name === "requestConsentInfo"
    ? { status: "NOT_REQUIRED", isConsentFormAvailable: false, canRequestAds: true, privacyOptionsRequirementStatus: "NOT_REQUIRED" }
    : name === "addListener" ? { remove: async () => {} } : {}) });
  window.Capacitor = { isNativePlatform: () => true, getPlatform: () => "android", registerPlugin: () => plugin };`;

const shots = [
  { file: "screen-1.png", level: 4, symbols: false, tap: null },
  { file: "screen-2.png", level: 16, symbols: false, tap: 1 },
  { file: "screen-3.png", level: 34, symbols: true, tap: null },
];
const browser = await chromium.launch();
for (const s of shots) {
  const page = await browser.newPage({ viewport: { width: 412, height: 732 }, deviceScaleFactor: 2.6262 });
  await page.addInitScript(`${APP}; localStorage.setItem("huetubes:v1", JSON.stringify({ level: ${s.level}, sound: true, symbols: ${s.symbols}, best: {} }));`);
  await page.goto(`http://127.0.0.1:${server.address().port}/`);
  await page.waitForSelector("#board .tube");
  await page.waitForTimeout(400);
  if (s.tap !== null) { await page.locator("#board .tube").nth(s.tap).click(); await page.waitForTimeout(400); }
  await page.screenshot({ path: OUT + s.file });
  await page.close();
  console.log("saved", s.file);
}
await browser.close();
server.close();
