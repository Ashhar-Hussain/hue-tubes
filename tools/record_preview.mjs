// Record the CrazyGames preview videos: real play of one level at a person's pace, solved with the game's own
// solver, in landscape 1920x1080 (16:9) and portrait 1080x1620 (2:3). Each video opens on the matching cover for
// one second, has no sound and lasts at most 20 seconds, as CrazyGames asks.
// Frames come from Chrome's screencast at double pixel density, so the marbles stay sharp at full size.
// Needs: python3 tools/build_portals.py, python3 tools/make_portal_covers.py, ffmpeg and Playwright.
// Run: CHROME_PATH=/usr/bin/google-chrome node tools/record_preview.mjs   (PREVIEW_LEVEL=11 by default)
import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFile, writeFile, mkdtemp, rm } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { deal, solve } from "../www/game-core.js";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
const SITE = join(ROOT, "dist", "itch");                   // the ad-free build, so no ad overlays appear
const OUT = join(ROOT, "store", "portals");
const LEVEL = Number(process.env.PREVIEW_LEVEL || 11);
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".png": "image/png" };

const plan = solve(deal(LEVEL).board);
if (!plan) throw new Error(`No solution for level ${LEVEL}`);

const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^\/+/, "") || "index.html";
  try { res.writeHead(200, { "content-type": TYPES[extname(path)] || "application/octet-stream" }); res.end(await readFile(join(SITE, path))); }
  catch { res.writeHead(404); res.end(); }
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const URL_ = `http://127.0.0.1:${server.address().port}/`;
const executablePath = process.env.CHROME_PATH || undefined;
const browser = await chromium.launch(executablePath ? { executablePath } : {});
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function record({ name, width, height, cover }) {
  const dir = await mkdtemp(join(tmpdir(), "hue-video-"));
  const context = await browser.newContext({ viewport: { width: width / 2, height: height / 2 }, deviceScaleFactor: 2 });
  await context.addInitScript((level) => {
    localStorage.setItem("huetubes:v1", JSON.stringify({ level, sound: false, symbols: false, best: {} }));
  }, LEVEL);
  const page = await context.newPage();
  await page.goto(URL_);
  await page.waitForSelector("#board .tube");
  await page.waitForTimeout(400);
  const boxes = [];
  for (const t of await page.locator("#board .tube").all()) boxes.push(await t.boundingBox());
  const at = (i) => [boxes[i].x + boxes[i].width / 2, boxes[i].y + boxes[i].height * 0.55];

  const cdp = await context.newCDPSession(page);
  const frames = [];
  cdp.on("Page.screencastFrame", async ({ data, metadata, sessionId }) => {
    frames.push({ data, t: metadata.timestamp });
    try { await cdp.send("Page.screencastFrameAck", { sessionId }); } catch {}
  });
  await cdp.send("Page.startScreencast", { format: "jpeg", quality: 92, maxWidth: width, maxHeight: height, everyNthFrame: 1 });
  const t0 = Date.now() / 1000;
  await wait(900);
  for (const [a, b] of plan) {
    await page.mouse.click(...at(a));
    await wait(260);
    await page.mouse.click(...at(b));
    await wait(640);
  }
  await page.waitForSelector("#win.on", { timeout: 5000 });
  await wait(2300);                                         // let the win card show
  const t1 = Date.now() / 1000;
  await cdp.send("Page.stopScreencast");
  await context.close();

  // frames arrive only when the screen changes, so each one is held until the next
  const list = [];
  frames.sort((x, y) => x.t - y.t);
  for (let i = 0; i < frames.length; i++) {
    const file = join(dir, `f${String(i).padStart(5, "0")}.jpg`);
    await writeFile(file, Buffer.from(frames[i].data, "base64"));
    const next = i + 1 < frames.length ? frames[i + 1].t : Math.max(frames[i].t + 0.05, frames[0].t + (t1 - t0));
    list.push(`file '${file}'`, `duration ${Math.max(next - frames[i].t, 0.001).toFixed(4)}`);
  }
  list.push(`file '${join(dir, `f${String(frames.length - 1).padStart(5, "0")}.jpg`)}'`);
  await writeFile(join(dir, "list.txt"), list.join("\n") + "\n");
  const out = join(OUT, `preview-${name}-${width}x${height}.mp4`);
  execFileSync("ffmpeg", ["-y", "-loglevel", "error",
    "-loop", "1", "-t", "1", "-i", cover,
    "-f", "concat", "-safe", "0", "-i", join(dir, "list.txt"),
    "-filter_complex",
    `[0:v]scale=${width}:${height},setsar=1,fps=30,format=yuv420p[c];[1:v]scale=${width}:${height},setsar=1,fps=30,format=yuv420p[g];[c][g]concat=n=2:v=1:a=0[v]`,
    "-map", "[v]", "-an", "-t", "20", "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-movflags", "+faststart", out]);
  await rm(dir, { recursive: true, force: true });
  return `${out} (${frames.length} frames, ${(t1 - t0 + 1).toFixed(1)} s with the cover)`;
}

try {
  for (const spec of [
    { name: "landscape", width: 1920, height: 1080, cover: join(OUT, "cover-landscape-1920x1080.png") },
    { name: "portrait", width: 1080, height: 1620, cover: join(OUT, "cover-portrait-800x1200.png") },
  ]) console.log(await record(spec));
} finally {
  await browser.close();
  server.close();
}
