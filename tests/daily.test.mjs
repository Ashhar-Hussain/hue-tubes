// The daily puzzle: the same solvable board for everyone on a given day, 7 to 9 colours.
import { test } from "node:test";
import assert from "node:assert/strict";
import { dealDaily, dailySpec, deal, solve, isSolved, pour, canPour } from "../www/game-core.js";

test("each day deals the same board every time", () => {
  for (const day of [1, 2, 24, 365, 1000]) assert.deepEqual(dealDaily(day), dealDaily(day));
});

test("days differ from each other and from the numbered levels", () => {
  const seen = new Set();
  for (let day = 1; day <= 60; day++) seen.add(JSON.stringify(dealDaily(day).board));
  assert.equal(seen.size, 60);
  for (let level = 1; level <= 60; level++) assert.ok(!seen.has(JSON.stringify(deal(level).board)));
});

test("every daily board for two years can be solved in par moves", () => {
  for (let day = 1; day <= 730; day++) {
    const { board, par } = dealDaily(day);
    const { colors, empty } = dailySpec(day);
    assert.equal(board.length, colors + empty);
    assert.ok(colors >= 7 && colors <= 9);
    const sol = solve(board, 60000);
    assert.ok(sol && sol.length === par, `day ${day}: solver disagrees with par`);
    let b = board.map((t) => t.slice());
    for (const [a, c] of sol) { assert.ok(canPour(b, a, c), `day ${day}: illegal move`); b = pour(b, a, c).board; }
    assert.ok(isSolved(b), `day ${day}: not solved`);
  }
});
