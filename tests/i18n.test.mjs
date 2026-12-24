// Checks the translation tables: every language has every string, with the same {placeholders}.
import { test } from "node:test";
import assert from "node:assert/strict";
import { STRINGS, RTL, pickLang, t } from "../www/i18n.js";

const EN = STRINGS.en;
const KEYS = Object.keys(EN).sort();
const holes = (s) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(",");

test("every language has exactly the English keys", () => {
  for (const [code, table] of Object.entries(STRINGS)) {
    assert.deepEqual(Object.keys(table).sort(), KEYS, `${code}: keys differ from English`);
  }
});

test("every string is filled in and keeps the English placeholders", () => {
  for (const [code, table] of Object.entries(STRINGS)) {
    for (const key of KEYS) {
      const s = table[key];
      assert.equal(typeof s, "string", `${code}.${key} is not text`);
      assert.ok(s.trim().length > 0, `${code}.${key} is empty`);
      assert.equal(holes(s), holes(EN[key]), `${code}.${key}: placeholders differ from English`);
    }
  }
});

test("short labels stay short enough for the buttons and the badge", () => {
  for (const [code, table] of Object.entries(STRINGS)) {
    for (const key of ["undo", "restart", "hint", "tube"]) assert.ok([...table[key]].length <= 11, `${code}.${key} is too long: ${table[key]}`);
    for (const key of ["free", "ad"]) assert.ok([...table[key]].length <= 10, `${code}.${key} is too long: ${table[key]}`);
  }
});

test("the language is picked from the browser's list, with sensible fallbacks", () => {
  assert.equal(pickLang(["pt-BR", "en"]), "pt");
  assert.equal(pickLang(["es-419"]), "es");
  assert.equal(pickLang(["ur-PK", "en-GB"]), "ur");
  assert.equal(pickLang(["zh-CN"]), "zh");
  assert.equal(pickLang(["zh-Hans-SG"]), "zh");
  assert.equal(pickLang(["zh-TW"]), "zh-Hant");
  assert.equal(pickLang(["zh-Hant-HK"]), "zh-Hant");
  assert.equal(pickLang(["in-ID"]), "id");
  assert.equal(pickLang(["xx-YY", "de-AT"]), "de");
  assert.equal(pickLang(["sw-KE"]), "en");
  assert.equal(pickLang([null, undefined, ""]), "en");
  assert.equal(pickLang([]), "en");
});

test("t fills placeholders and falls back to English", () => {
  assert.equal(t("pour", { a: 3, b: 5 }, "en"), "Pour tube 3 into tube 5");
  assert.equal(t("result", { m: 17, p: 15 }, "en"), "17 moves, par 15.");
  assert.equal(t("pour", { a: 3, b: 5 }, "tr"), "3. tüpü 5. tüpe dök");
  assert.equal(t("undo", {}, "no-such-language"), "Undo");
  assert.equal(t("no-such-key", {}, "en"), "no-such-key");
});

test("right-to-left languages are marked", () => {
  assert.ok(RTL.has("ar") && RTL.has("ur"));
  for (const code of RTL) assert.ok(code in STRINGS, `${code} is marked RTL but has no strings`);
});
