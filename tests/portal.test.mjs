// Tests for www/portal-ads.js with a fake CrazyGames SDK: free hints, rewarded hints, midgame pacing,
// muting while an ad plays, and the gameplay events CrazyGames asks for.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createCrazyGamesAds } from "../www/portal-ads.js";
import { AD_RULES } from "../www/ads-config.js";

function fakeSdk({ environment = "crazygames", ad = "finish", initFails = false } = {}) {
  const calls = [];
  const sdk = {
    environment,
    async init() { calls.push("init"); if (initFails) throw new Error("no sdk"); },
    game: {
      gameplayStart: () => calls.push("gameplayStart"),
      gameplayStop: () => calls.push("gameplayStop"),
      happytime: () => calls.push("happytime"),
    },
    ad: {
      requestAd(type, cb) {
        calls.push(["requestAd", type]);
        if (ad === "throw") throw new Error("sdk broken");
        if (ad === "unfilled") { setTimeout(() => cb.adError({ code: "unfilled" }), 1); return; }
        setTimeout(() => { cb.adStarted(); sdk.seenDuringAd.push(ads.snapshot().adPlaying); setTimeout(() => cb.adFinished(), 2); }, 1);
      },
    },
    seenDuringAd: [],
  };
  let ads;
  const make = (opts = {}) => (ads = createCrazyGamesAds({ sdk, ...opts }));
  return { sdk, calls, make };
}

test("free hints come first, then a rewarded video, and the game is muted while it plays", async () => {
  const { sdk, calls, make } = fakeSdk();
  const ads = make();
  await ads.init();
  ads.onLevel(1);
  assert.deepEqual(await ads.requestHint(), { ok: true, via: "free" });
  assert.equal(ads.snapshot().freeHints, 0);
  assert.deepEqual(await ads.requestHint(), { ok: true, via: "ad" });
  assert.deepEqual(sdk.seenDuringAd, [true]);
  assert.equal(ads.snapshot().adPlaying, false);
  assert.ok(calls.some((c) => Array.isArray(c) && c[1] === "rewarded"));
  assert.equal(calls.filter((c) => c === "gameplayStop").length, 1);   // stopped for the ad, started again after
  assert.equal(calls.at(-1), "gameplayStart");
});

test("an unfilled or broken ad still gives the hint", async () => {
  for (const ad of ["unfilled", "throw"]) {
    const { make } = fakeSdk({ ad });
    const ads = make();
    await ads.init();
    ads.onLevel(5);
    await ads.requestHint();                                           // the free one
    assert.deepEqual(await ads.requestHint(), { ok: true, via: "fallback" });
    assert.equal(ads.snapshot().busy, false);
  }
});

test("restarting a level does not refill its free hint; a new level does", async () => {
  const { make } = fakeSdk();
  const ads = make();
  await ads.init();
  ads.onLevel(3);
  await ads.requestHint();
  ads.onLevel(3);
  assert.equal(ads.snapshot().freeHints, 0);
  ads.onLevel(4);
  assert.equal(ads.snapshot().freeHints, AD_RULES.freeHintsPerLevel);
});

test("midgame ads follow the same pacing as the Android app", async () => {
  let clock = 0;
  const { calls, make } = fakeSdk();
  const ads = make({ now: () => clock });
  await ads.init();
  const midgames = () => calls.filter((c) => Array.isArray(c) && c[1] === "midgame").length;
  for (let level = 1; level < AD_RULES.interstitialFromLevel; level++) assert.equal(await ads.betweenLevels(level), false);
  assert.equal(midgames(), 0);                                         // never early in the game
  clock = 10_000_000;
  assert.equal(await ads.betweenLevels(8), true);                      // due: level 8, three solved since the last
  assert.equal(midgames(), 1);
  clock += 1000;
  for (const level of [9, 10, 11]) await ads.betweenLevels(level);
  assert.equal(midgames(), 1);                                         // too soon after the last one
  clock += AD_RULES.interstitialMinSeconds * 1000;
  assert.equal(await ads.betweenLevels(12), true);
});

test("three stars send a happy moment; solving stops gameplay", async () => {
  const { calls, make } = fakeSdk();
  const ads = make();
  await ads.init();
  ads.onLevel(2);
  ads.levelSolved(2, 3);
  ads.levelSolved(3, 2);
  assert.equal(calls.filter((c) => c === "happytime").length, 1);
  assert.equal(calls.filter((c) => c === "gameplayStop").length, 2);
});

test("outside CrazyGames, or if the SDK fails, there are no ads and every hint is free", async () => {
  for (const opts of [{ environment: "disabled" }, { initFails: true }]) {
    const { calls, make } = fakeSdk(opts);
    const ads = make();
    await ads.init();
    ads.onLevel(1);
    for (let i = 0; i < 3; i++) assert.deepEqual(await ads.requestHint(), { ok: true, via: "free" });
    assert.equal(await ads.betweenLevels(20), false);
    assert.ok(!calls.some((c) => Array.isArray(c)));
  }
});
