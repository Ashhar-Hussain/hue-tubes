import { CAP, deal, dealDaily, canPour, isDone, isSolved, hintPlanner, topRun } from "./game-core.js";
import setupAds from "./ads.js";
import { t as tx, localizePage } from "./i18n.js";
{
  const $ = (s) => document.querySelector(s);
  // Twelve marble colours chosen to stay apart from each other, each with a shape for colour-blind play.
  const COLORS = ["#ff4d5e", "#ff9f1c", "#ffe14d", "#9be15d", "#2ec27e", "#1fd1d1", "#4cc9ff", "#3a6bff", "#9b5de5", "#f15bb5", "#ffb3c7", "#a0703c"];
  const SYMBOLS = ["●", "▲", "■", "◆", "★", "✚", "♥", "▼", "⬟", "✦", "◐", "✖"];
  const KEY = "huetubes:v1";
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch {} };
  const store = Object.assign({ level: 1, sound: true, symbols: false, best: {}, daily: { last: 0, streak: 0, results: {} } }, load());
  // The daily puzzle is numbered from 1 December 2026 in the player's own time zone; ?day=N opens another day's puzzle.
  const DAILY_EPOCH = Date.UTC(2026, 11, 1), SHARE_URL = "https://hue-tubes.netlify.app/";
  const today = () => { const d = new Date(); return Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - DAILY_EPOCH) / 86400000) + 1; };
  const dayParam = Number(new URLSearchParams(location.search).get("day"));
  const dailyNumber = () => (Number.isInteger(dayParam) && dayParam > 0 ? dayParam : today());
  let mode = "levels", dailyDay = 0;

  let tubes = [], start = [], history = [], selected = -1, movesMade = 0, par = 0, extraUsed = false, busy = false, nextId = 0, advancing = false;
  const ads = setupAds();
  const findHint = hintPlanner();
  const colorsOf = () => tubes.map((t) => t.map((b) => b.c));

  // Sound effects are synthesised, so the game needs no audio files and works offline.
  let ctx = null, adPlaying = false;
  function tone(freq, dur = 0.08, type = "sine", gain = 0.12, when = 0) {
    if (!store.sound || adPlaying) return;
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + when;
      o.type = type; o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur + 0.02);
    } catch {}
  }
  const buzz = (ms) => { try { navigator.vibrate && navigator.vibrate(ms); } catch {} };
  const sfx = {
    pick: () => { tone(660, 0.06, "triangle"); buzz(8); },
    pour: () => { tone(520, 0.07, "triangle"); tone(780, 0.09, "triangle", 0.1, 0.07); },
    nope: () => { tone(140, 0.12, "square", 0.06); buzz([12, 40, 12]); },
    done: () => { [880, 1175].forEach((f, i) => tone(f, 0.16, "sine", 0.1, i * 0.09)); buzz(20); },
    win: () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, "sine", 0.12, i * 0.11)); buzz([30, 50, 30]); },
  };

  function toast(text) { const t = $("#toast"); t.textContent = text; t.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("on"), 1600); }

  function setBoard(d, keepBoard) {
    par = d.par;
    start = d.board.map((t) => t.map((c) => ({ id: nextId++, c })));
    tubes = keepBoard || start.map((t) => t.slice());
    history = []; selected = -1; movesMade = 0; extraUsed = false;
    $("#par").textContent = tx("movesPar", { p: par });
    $("#win").classList.remove("on");
  }

  function startLevel(level, keepBoard) {
    mode = "levels";
    setBoard(deal(level), keepBoard);
    $("#level").textContent = level;
    $("#levelLabel").textContent = tx("level");
    $("#daily").setAttribute("aria-pressed", "false");
    $("#prompt").style.opacity = level === 1 ? "1" : "0";
    ads.onLevel(level);
    build(); render();
  }

  // The daily puzzle shares the current level's hint allowance and never triggers a full-screen ad.
  function startDaily() {
    mode = "daily"; dailyDay = dailyNumber();
    setBoard(dealDaily(dailyDay));
    $("#level").textContent = `#${dailyDay}`;
    $("#levelLabel").textContent = tx("daily");
    $("#daily").setAttribute("aria-pressed", "true");
    $("#prompt").style.opacity = "0";
    build(); render();
    const done = store.daily.results[dailyDay];
    if (done) showDailyCard(done);
  }

  // Size the rack to the screen: one row up to 7 tubes, two rows after that.
  function layout() {
    const n = tubes.length, rows = n > 7 ? 2 : 1, perRow = Math.ceil(n / rows);
    const main = $("main").getBoundingClientRect();
    const gap = Math.max(8, Math.min(18, main.width / perRow / 6));
    const tw = Math.min(64, (main.width - gap * (perRow - 1) - 8) / perRow);
    const bs = Math.floor(tw - 10), th = Math.min(bs * CAP + bs * 0.9 + 6, (main.height - 30 - (rows - 1) * 30) / rows);
    const ball = Math.min(bs, Math.floor((th - 14) / (CAP + 0.8)));
    const b = $("#board").style;
    b.setProperty("--tw", `${tw}px`); b.setProperty("--th", `${th}px`); b.setProperty("--bs", `${ball}px`); b.setProperty("--gap", `${gap}px`); b.setProperty("--rowgap", `${Math.max(24, ball * 0.7)}px`);
    return { rows, perRow, ball, th };
  }

  let tubeEls = [], ballEls = new Map();
  function build() {
    const board = $("#board"), { rows, perRow } = layout();
    board.replaceChildren();
    tubeEls = [];
    for (let r = 0; r < rows; r++) {
      const row = document.createElement("div"); row.className = "row";
      for (let i = r * perRow; i < Math.min(tubes.length, (r + 1) * perRow); i++) {
        const t = document.createElement("button");
        t.className = "tube"; t.type = "button"; t.setAttribute("aria-label", tx("tubeN", { n: i + 1 }));
        t.addEventListener("click", () => tap(i));
        row.append(t); tubeEls[i] = t;
      }
      board.append(row);
    }
    ballEls = new Map();
    tubes.flat().forEach((b) => ballEls.set(b.id, makeBall(b)));
  }
  function makeBall(b) {
    const el = document.createElement("div"), i = document.createElement("i");
    el.className = "ball";
    el.style.background = `radial-gradient(circle at 35% 30%, ${COLORS[b.c]} 0%, ${COLORS[b.c]} 45%, color-mix(in srgb, ${COLORS[b.c]} 70%, #000) 100%)`;
    i.textContent = SYMBOLS[b.c]; el.append(i);
    return el;
  }

  // Each marble keeps its element; moving between tubes animates from where it was to where it lands.
  function render() {
    const { ball, th } = layout();
    document.body.classList.toggle("sym", store.symbols);
    const before = new Map();
    ballEls.forEach((el, id) => { if (el.isConnected) before.set(id, el.getBoundingClientRect()); });
    tubes.forEach((t, i) => {
      const tubeEl = tubeEls[i];
      tubeEl.classList.toggle("sel", i === selected);
      tubeEl.classList.toggle("done", t.length === CAP && isDone(t.map((b) => b.c)));
      const lift = i === selected ? topRun(t.map((b) => b.c)) : 0;
      t.forEach((b, k) => {
        const el = ballEls.get(b.id);
        if (el.parentElement !== tubeEl) tubeEl.append(el);
        const y = th - 8 - ball * (k + 1) - k * 2 - (k >= t.length - lift ? ball * 0.9 + 14 : 0);
        el.style.top = `${y}px`;
      });
    });
    ballEls.forEach((el, id) => {
      const was = before.get(id);
      if (!was || !el.isConnected) return;
      const now = el.getBoundingClientRect(), dx = was.left - now.left, dy = was.top - now.top;
      if (!dx && !dy) return;
      el.style.transition = "none"; el.style.transform = `translate(${dx}px, ${dy}px)`;
      requestAnimationFrame(() => { el.style.transition = ""; el.style.transform = ""; });
    });
    $("#moves").textContent = movesMade;
    $("#undo").disabled = !history.length;
    $("#extra").disabled = extraUsed;
  }

  function tap(i) {
    if (busy) return;
    const cols = colorsOf();
    if (selected === -1) {
      if (!cols[i].length || isDone(cols[i]) && cols[i].length === CAP) { if (cols[i].length) sfx.nope(); return; }
      selected = i; sfx.pick(); render(); return;
    }
    if (selected === i) { selected = -1; render(); return; }
    if (!canPour(cols, selected, i)) {
      if (cols[i].length) { selected = i; sfx.pick(); render(); return; }
      tubeEls[i].classList.remove("shake"); void tubeEls[i].offsetWidth; tubeEls[i].classList.add("shake"); sfx.nope(); return;
    }
    history.push(tubes.map((t) => t.slice()));
    const from = tubes[selected], to = tubes[i];
    const n = Math.min(topRun(cols[selected]), CAP - to.length);
    for (let k = 0; k < n; k++) to.push(from.pop());
    movesMade++; selected = -1;
    $("#prompt").style.opacity = "0";
    render(); sfx.pour();
    const tc = colorsOf()[i];
    if (tc.length === CAP && isDone(tc)) setTimeout(sfx.done, 180);
    if (isSolved(colorsOf())) setTimeout(won, 450);
  }

  const starsFor = (m, p) => (m <= p ? 3 : m <= Math.ceil(p * 1.3) ? 2 : 1);
  function showStars(stars) {
    $("#stars").replaceChildren(...[0, 1, 2].map((k) => { const s = document.createElement("span"); s.textContent = "★"; if (k < stars) s.className = "on"; return s; }));
  }

  // The first finish of the day is the one that counts and can be shared.
  function recordDaily(stars) {
    const d = store.daily, day = dailyDay;
    if (!d.results[day]) {
      d.results[day] = { m: movesMade, p: par, s: stars };
      d.streak = d.last === day - 1 ? d.streak + 1 : d.last === day ? d.streak : 1;
      d.last = Math.max(d.last, day);
      Object.keys(d.results).map(Number).sort((a, b) => b - a).slice(40).forEach((k) => delete d.results[k]);
      save();
    }
    return d.results[day];
  }
  function showDailyCard(r) {
    $("#winH").textContent = tx("dailySolved", { n: dailyDay });
    showStars(r.s);
    $("#winText").textContent = `${tx("result", { m: r.m, p: r.p })} ${tx(r.s === 3 ? "perfect" : "tryFewer")}`;
    const streak = $("#winStreak");
    streak.textContent = tx("streak", { n: store.daily.streak }); streak.hidden = !store.daily.streak;
    $("#share").hidden = false;
    $("#next").textContent = tx("backToLevels");
    $("#win").classList.add("on");
    $("#share").focus();
  }
  async function shareDaily() {
    const r = store.daily.results[dailyDay];
    if (!r) return;
    const lines = [`Hue Tubes · ${tx("dailyN", { n: dailyDay })} · ${"★".repeat(r.s)}${"☆".repeat(3 - r.s)}`, tx("result", { m: r.m, p: r.p })];
    if (!globalThis.HUE_PORTAL) lines.push(SHARE_URL); // game portals do not allow links to other sites
    const text = lines.join("\n");
    if (navigator.share && !globalThis.HUE_PORTAL) {
      try { await navigator.share({ text }); return; } catch (e) { if (e && e.name === "AbortError") return; }
    }
    try { await navigator.clipboard.writeText(text); toast(tx("copied")); } catch { toast(tx("copyFailed")); }
  }

  function won() {
    const level = store.level;
    const stars = starsFor(movesMade, par);
    if (mode === "daily") {
      const r = recordDaily(stars);
      showDailyCard(r); sfx.win();
      if (ads.levelSolved) ads.levelSolved(level, stars);
      return;
    }
    store.best[level] = Math.min(store.best[level] || Infinity, movesMade);
    store.level = level + 1; save();
    $("#winH").textContent = tx("solved", { n: level });
    showStars(stars);
    $("#winText").textContent = `${tx("result", { m: movesMade, p: par })} ${tx(stars === 3 ? "perfect" : "tryFewer")}`;
    $("#winStreak").hidden = true; $("#share").hidden = true;
    $("#next").textContent = tx("next");
    $("#win").classList.add("on"); sfx.win();
    if (ads.levelSolved) ads.levelSolved(level, stars);
    $("#next").focus();
  }

  $("#next").addEventListener("click", async () => {
    if (advancing) return;
    if (mode === "daily") { startLevel(store.level); return; }
    advancing = true;
    $("#win").classList.remove("on");
    try { await ads.betweenLevels(store.level - 1); } finally { advancing = false; startLevel(store.level); }
  });
  $("#share").addEventListener("click", shareDaily);
  $("#daily").addEventListener("click", () => { if (busy || advancing) return; if (mode === "daily") startLevel(store.level); else startDaily(); });
  $("#undo").addEventListener("click", () => { if (busy || !history.length) return; tubes = history.pop(); movesMade = Math.max(0, movesMade - 1); selected = -1; if (tubes.length !== tubeEls.length) build(); render(); tone(440, 0.05); });
  $("#restart").addEventListener("click", () => { if (busy) return; tubes = start.map((t) => t.slice()); history = []; movesMade = 0; selected = -1; extraUsed = false; build(); render(); tone(330, 0.08); });
  $("#extra").addEventListener("click", () => { if (busy || extraUsed) return; history.push(tubes.map((t) => t.slice())); tubes.push([]); extraUsed = true; build(); render(); toast(tx("extraAdded")); tone(700, 0.08); });
  // A hint is checked first, so a free hint or a video is never spent when no move can help.
  $("#hint").addEventListener("click", () => {
    if (busy) return;
    busy = true;
    setTimeout(async () => {
      const h = findHint(colorsOf());
      if (!h) { busy = false; toast(tx("noWay")); sfx.nope(); return; }
      let gate;
      try { gate = await ads.requestHint(); } finally { busy = false; }
      if (!gate.ok) { if (gate.reason === "cancelled") toast(tx("watchToEnd")); return; }
      selected = -1; render();
      h.forEach((i) => { tubeEls[i].classList.remove("hint"); void tubeEls[i].offsetWidth; tubeEls[i].classList.add("hint"); });
      toast(tx("pour", { a: h[0] + 1, b: h[1] + 1 }) + (gate.via === "fallback" ? ` ${tx("freeThisTime")}` : ""));
    }, 20);
  });
  // Ads only run in the Android app: the banner's height is kept clear and the hint button shows what a hint costs.
  function renderAds(s) {
    document.documentElement.style.setProperty("--ad-h", `${s.bannerHeight}px`);
    const tag = $("#hintTag"), btn = $("#hint");
    if (!s.enabled) { tag.hidden = true; btn.setAttribute("aria-label", tx("hint")); }
    else if (s.freeHints > 0) { tag.hidden = false; tag.textContent = tx("free"); btn.setAttribute("aria-label", tx("hintFree", { n: s.freeHints })); }
    else { tag.hidden = false; tag.textContent = tx("ad"); btn.setAttribute("aria-label", tx("hintAd")); }
    btn.classList.toggle("wait", s.busy);
    $("#adChoices").hidden = !s.privacyOptions;
    // a web portal's video ad mutes the game while it plays
    if (!!s.adPlaying !== adPlaying) { adPlaying = !!s.adPlaying; if (ctx) (adPlaying ? ctx.suspend() : ctx.resume()).catch(() => {}); }
  }
  ads.subscribe(renderAds);
  renderAds(ads.snapshot());
  $("#adChoices").addEventListener("click", () => ads.showPrivacyOptions());
  const toggle = (btn, keyName) => { store[keyName] = !store[keyName]; btn.setAttribute("aria-pressed", String(store[keyName])); save(); render(); };
  $("#sound").setAttribute("aria-pressed", String(store.sound));
  $("#symbols").setAttribute("aria-pressed", String(store.symbols));
  $("#sound").addEventListener("click", (e) => toggle(e.currentTarget, "sound"));
  $("#symbols").addEventListener("click", (e) => toggle(e.currentTarget, "symbols"));
  // Long button labels (Russian, Polish, Indonesian) can need a smaller size on narrow phones.
  function fitFooter() {
    const header = $("header");
    header.classList.remove("compact");
    if (header.scrollWidth > header.clientWidth + 1) header.classList.add("compact");
    const footer = $("footer"), btns = [...footer.querySelectorAll(".btn")];
    const oneRow = () => new Set(btns.map((b) => Math.round(b.getBoundingClientRect().top))).size === 1;
    footer.classList.remove("tight", "tighter");
    for (const cls of ["tight", "tighter"]) { if (oneRow()) break; footer.classList.remove("tight", "tighter"); footer.classList.add(cls); }
  }
  const resizer = new ResizeObserver(() => { if (tubeEls.length) render(); });
  resizer.observe($("main"));
  new ResizeObserver(fitFooter).observe(document.body);

  localizePage();
  fitFooter();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitFooter).catch(() => {});
  startLevel(store.level);
  ads.init();
  // Offline support for the web version; the Android app already ships its files, so it skips this.
  const nativeApp = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  // Game portals (CrazyGames, itch.io) host the files themselves, so their builds skip it too.
  if (!nativeApp && !globalThis.HUE_PORTAL && "serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
  if (globalThis.HUE_PORTAL) { const legal = document.querySelector(".legal"); if (legal) legal.style.display = "none"; }
}
