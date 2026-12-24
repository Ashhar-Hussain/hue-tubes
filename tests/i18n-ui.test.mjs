// Opens the game in every language on a small phone screen (360 x 740) in headless Chromium and checks
// that the text fits, right-to-left languages are laid out right to left, and a hint can be read and played.
import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFile, mkdir } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
import { STRINGS, RTL } from "../www/i18n.js";

const ROOT = fileURLToPath(new URL("../www/", import.meta.url));
const SHOTS = process.env.I18N_SHOTS; // set to a folder to save one screenshot per language
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".png": "image/png", ".webmanifest": "application/manifest+json" };
// ?wide=1 serves the page with a wide font (DejaVu Sans, the usual Linux fallback) to check that long
// labels still fit when the phone's font is wider than expected.
const WIDE = '<style>body,button{font-family:"DejaVu Sans","Verdana",sans-serif!important}</style></head>';
const server = createServer(async (req, res) => {
  const url = new URL(req.url, "http://x");
  const path = normalize(decodeURIComponent(url.pathname)).replace(/^\/+/, "") || "index.html";
  try {
    let body = await readFile(join(ROOT, path));
    if (path === "index.html" && url.searchParams.get("wide") === "1") body = String(body).replace("</head>", WIDE);
    res.writeHead(200, { "content-type": TYPES[extname(path)] || "application/octet-stream" }); res.end(body);
  } catch { res.writeHead(404); res.end(); }
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const BASE = `http://127.0.0.1:${server.address().port}/`;
if (SHOTS) await mkdir(SHOTS, { recursive: true });

const browser = await chromium.launch();
let checks = 0;
let font = "";
const ok = (cond, msg) => { assert.ok(cond, msg + font); checks++; };

try {
  for (const code of Object.keys(STRINGS)) for (const wide of [false, true]) {
    const page = await browser.newPage({ viewport: { width: 360, height: 740 }, deviceScaleFactor: 2 });
    font = wide ? " [wide font]" : "";
    const errors = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    await page.goto(`${BASE}?lang=${encodeURIComponent(code)}${wide ? "&wide=1" : ""}`);
    await page.waitForSelector("#board .tube");
    await page.waitForTimeout(150);

    const info = await page.evaluate(() => {
      const btns = [...document.querySelectorAll("footer .btn")];
      const header = document.querySelector("header");
      return {
        lang: document.documentElement.lang,
        dir: document.documentElement.dir,
        tops: btns.map((b) => Math.round(b.getBoundingClientRect().top)),
        overflow: btns.filter((b) => b.scrollWidth > b.clientWidth + 1).map((b) => b.id),
        headerOverflow: header.scrollWidth > header.clientWidth + 1,
        pageOverflow: document.documentElement.scrollWidth > window.innerWidth + 1,
        undo: document.querySelector("#undo span").textContent,
        par: document.querySelector("#par").textContent,
        // CJK and Hangul labels must not break between characters ("关" over "卡")
        levelLines: (() => { const el = document.querySelector('[data-i18n="level"]'); return Math.round(el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight || "13")); })(),
        parLines: (() => { const el = document.querySelector("#par"); return Math.round(el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight || "13")); })(),
      };
    });
    ok(info.lang === code, `${code}: html lang is ${info.lang}`);
    ok(info.dir === (RTL.has(code) ? "rtl" : "ltr"), `${code}: direction is ${info.dir}`);
    ok(new Set(info.tops).size === 1, `${code}: the four buttons fit on one row (${info.tops})`);
    ok(info.overflow.length === 0, `${code}: button text overflows in ${info.overflow}`);
    ok(!info.headerOverflow && !info.pageOverflow, `${code}: header or page is wider than the screen`);
    ok(info.undo === STRINGS[code].undo, `${code}: Undo label is translated`);
    ok(info.levelLines === 1, `${code}: the Level label stays on one line (${info.levelLines})`);
    ok(info.parLines <= 2, `${code}: the moves label takes at most two lines (${info.parLines})`);
    ok(/\d/.test(info.par) && info.par !== STRINGS.en.movesPar, `${code}: moves label shows the par (${info.par})`);

    // A hint names two tubes; the first number is the tube to pour from, the second the tube to pour into.
    await page.click("#hint");
    await page.waitForFunction(() => document.querySelector("#toast").textContent.length > 0, null, { timeout: 5000 });
    const text = await page.textContent("#toast");
    const nums = (text.match(/\d+/g) || []).map(Number);
    ok(nums.length === 2, `${code}: the hint names two tubes (${text})`);
    const tubes = page.locator("#board .tube");
    await tubes.nth(nums[0] - 1).click();
    await tubes.nth(nums[1] - 1).click();
    await page.waitForFunction(() => document.querySelector("#moves").textContent === "1", null, { timeout: 3000 });
    ok(true, `${code}: the hinted move was played`);
    if (SHOTS) await page.screenshot({ path: join(SHOTS, `${code}${wide ? "-wide" : ""}.png`) });
    ok(errors.length === 0, `${code}: page errors: ${errors.join(" | ")}`);
    await page.close();
  }
} finally {
  await browser.close();
  server.close();
}
console.log(`${checks}/${checks} language checks passed (${Object.keys(STRINGS).length} languages, normal and wide font)`);
