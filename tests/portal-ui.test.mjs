// End-to-end checks of the portal builds in headless Chromium (run `python3 tools/build_portals.py` first).
// The CrazyGames build gets a stand-in for the CrazyGames SDK; the itch.io build runs with no ads.
import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";

const DIST = fileURLToPath(new URL("../dist/", import.meta.url));
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".png": "image/png" };
const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^\/+/, "");
  try { res.writeHead(200, { "content-type": TYPES[extname(path)] || "application/octet-stream" }); res.end(await readFile(join(DIST, path))); }
  catch { res.writeHead(404); res.end(); }
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const BASE = `http://127.0.0.1:${server.address().port}/`;

// A stand-in for https://sdk.crazygames.com/crazygames-sdk-v3.js: logs every call and plays each ad in 40 ms.
const FAKE_SDK = `
  window.__cg = [];
  window.CrazyGames = { SDK: {
    environment: "crazygames",
    init: async () => { window.__cg.push("init"); },
    game: { gameplayStart: () => window.__cg.push("gameplayStart"), gameplayStop: () => window.__cg.push("gameplayStop"),
            happytime: () => window.__cg.push("happytime") },
    ad: { requestAd: (type, cb) => { window.__cg.push("ad:" + type);
            setTimeout(() => { cb.adStarted(); window.__cg.push("muted:" + document.querySelector("#hint").classList.contains("wait"));
              setTimeout(() => cb.adFinished(), 40); }, 10); } },
  } };
`;

const executablePath = process.env.CHROME_PATH || undefined;
const browser = await chromium.launch(executablePath ? { executablePath } : {});
let checks = 0;
const ok = (cond, msg) => { assert.ok(cond, msg); checks++; };

async function open(build) {
  const page = await browser.newPage({ viewport: { width: 412, height: 915 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  await page.route("https://sdk.crazygames.com/**", (route) => route.fulfill({ status: 200, contentType: "text/javascript", body: FAKE_SDK }));
  await page.goto(`${BASE}${build}/index.html`);
  await page.waitForSelector("#board .tube");
  await page.waitForTimeout(200);
  return { page, errors };
}

async function hint(page) {
  await page.evaluate(() => { document.querySelector("#toast").textContent = ""; });
  await page.click("#hint");
  await page.waitForFunction(() => document.querySelector("#toast").textContent.length > 0, null, { timeout: 5000 });
  return page.textContent("#toast");
}

try {
  {
    const { page, errors } = await open("crazygames");
    const first = await hint(page);
    ok(/Pour tube \d+ into tube \d+$/.test(first), `crazygames: first hint is free (${first})`);
    ok((await page.textContent("#hintTag")).includes("AD"), "crazygames: the badge now shows that a hint costs a video");
    const second = await hint(page);
    ok(/Pour tube \d+ into tube \d+$/.test(second), `crazygames: second hint after the video (${second})`);
    const calls = await page.evaluate(() => window.__cg);
    ok(calls[0] === "init" && calls.includes("gameplayStart"), "crazygames: SDK started and gameplay reported");
    ok(calls.includes("ad:rewarded") && calls.includes("gameplayStop"), "crazygames: rewarded video, gameplay paused for it");
    ok(await page.locator(".legal").isHidden(), "crazygames: no footer links");
    ok(await page.evaluate(async () => !(navigator.serviceWorker && (await navigator.serviceWorker.getRegistrations()).length)),
      "crazygames: no service worker");
    ok(errors.length === 0, `crazygames: no errors (${errors.join(" | ")})`);
    await page.close();
  }
  {
    const { page, errors } = await open("itch");
    for (let i = 0; i < 3; i++) ok(/Pour tube/.test(await hint(page)), "itch: every hint is free");
    ok(await page.locator("#hintTag").isHidden(), "itch: no ad badge");
    ok(await page.locator(".legal").isHidden(), "itch: no footer links");
    ok(errors.length === 0, `itch: no errors (${errors.join(" | ")})`);
    await page.close();
  }
  console.log(`portal builds: ${checks} checks passed`);
} finally {
  await browser.close();
  server.close();
}
