import { deal, solve, pour, canPour, isSolved, moves, levelSpec, hint, hintPlanner, CAP } from "../www/game-core.js";
let pass = 0, fail = 0;
const check = (name, ok, got) => { if (ok) pass++; else fail++; if (!ok) console.log(`FAIL ${name} -> ${JSON.stringify(got)}`); };
const t0 = Date.now(), times = [];
for (let level = 1; level <= 60; level++) {
  const s = Date.now();
  const { board, par } = deal(level);
  times.push(Date.now() - s);
  const { colors, empty } = levelSpec(level);
  check(`level ${level} size`, board.length === colors + empty, board.length);
  const counts = {};
  board.flat().forEach((c) => (counts[c] = (counts[c] || 0) + 1));
  check(`level ${level} balls`, Object.values(counts).every((n) => n === CAP) && Object.keys(counts).length === colors, counts);
  const again = deal(level);
  check(`level ${level} deterministic`, JSON.stringify(again.board) === JSON.stringify(board), level);
  // Replay the solver's moves and confirm each pour is legal and the end is solved.
  const sol = solve(board, 200000);
  let b = board, legal = !!sol;
  for (const [a, c] of sol || []) { if (!canPour(b, a, c)) { legal = false; break; } b = pour(b, a, c).board; }
  check(`level ${level} solvable by legal pours`, legal && isSolved(b), { level, par, sol: sol && sol.length });
}
// Pressing Hint again and again must finish every level (no going round in circles).
for (let level = 1; level <= 40; level++) {
  const next = hintPlanner();
  let b = deal(level).board, steps = 0, legal = true;
  while (!isSolved(b) && steps < 400) {
    const m = next(b);
    if (!m || !canPour(b, m[0], m[1])) { legal = false; break; }
    b = pour(b, m[0], m[1]).board; steps++;
  }
  check(`level ${level} solved by following hints`, legal && isSolved(b), { level, steps });
}
{
  // Leaving the plan (a different move, then Undo-like moves) still ends in a solution.
  const next = hintPlanner();
  const start = deal(12).board;
  let b = start;
  const first = next(b);
  const other = moves(b).find(([a, c]) => a !== first[0] || c !== first[1]);
  b = pour(b, other[0], other[1]).board;
  let steps = 0;
  while (!isSolved(b) && steps < 400) { const m = next(b); if (!m) break; b = pour(b, m[0], m[1]).board; steps++; }
  check("hints recover after the player leaves the plan", isSolved(b), steps);
  const again = hintPlanner();
  const m1 = again(start), afterOne = pour(start, m1[0], m1[1]).board;
  const m2 = again(afterOne);
  check("hint after following a hint is the plan's next move, not an undo", !(m2[0] === m1[1] && m2[1] === m1[0]), [m1, m2]);
  check("hint for a board seen earlier on the plan repeats that step", JSON.stringify(again(start)) === JSON.stringify(m1), m1);
}
const h = hint(deal(5).board);
check("hint gives a legal move", h && canPour(deal(5).board, h[0], h[1]), h);
check("solved board has no useful moves", moves([[0, 0, 0, 0], [1, 1, 1, 1], []]).length === 0, moves([[0, 0, 0, 0], [1, 1, 1, 1], []]));
const p = pour([[1, 0, 0], [0], []], 0, 1);
check("pour moves the whole top run that fits", JSON.stringify(p.board) === JSON.stringify([[1], [0, 0, 0], []]) && p.moved === 2, p);
check("cannot pour onto another colour", !canPour([[1], [0]], 0, 1), false);
console.log(`${pass}/${pass + fail} passed in ${Date.now() - t0} ms; slowest deal ${Math.max(...times)} ms; level 60 spec`, levelSpec(60));
process.exit(fail ? 1 : 0);
