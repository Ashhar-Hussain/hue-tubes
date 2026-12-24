// Hue Tubes game logic: deal, legal pours, solver and hints. Pure functions, shared by the app and the tests.
// A board is an array of tubes; each tube is an array of colour ids from bottom to top. Every tube holds CAP balls.

export const CAP = 4;

// Small seeded random generator, so level N is always the same puzzle.
export function rng(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

export function levelSpec(level) {
  const colors = Math.min(3 + Math.floor((level - 1) / 3), 12);
  return { colors, empty: colors <= 9 ? 2 : 3 };
}

export const top = (t) => t[t.length - 1];

// How many balls of the top colour sit together at the top of a tube.
export function topRun(t) {
  if (!t.length) return 0;
  let n = 1;
  while (n < t.length && t[t.length - 1 - n] === top(t)) n++;
  return n;
}

export function canPour(board, a, b) {
  if (a === b) return false;
  const from = board[a], to = board[b];
  if (!from.length || to.length >= CAP) return false;
  return !to.length || top(to) === top(from);
}

export function pour(board, a, b) {
  const next = board.map((t) => t.slice());
  const n = Math.min(topRun(next[a]), CAP - next[b].length);
  for (let i = 0; i < n; i++) next[b].push(next[a].pop());
  return { board: next, moved: n };
}

export const isDone = (t) => t.length === 0 || (t.length === CAP && t.every((c) => c === t[0]));
export const isSolved = (board) => board.every(isDone);

// Moves worth considering: skip pouring a finished-looking single-colour tube into an empty one.
export function moves(board) {
  const out = [];
  for (let a = 0; a < board.length; a++) {
    const from = board[a];
    if (!from.length || isDone(from)) continue;
    const uniform = topRun(from) === from.length;
    for (let b = 0; b < board.length; b++) {
      if (!canPour(board, a, b)) continue;
      if (uniform && board[b].length === 0) continue;
      out.push([a, b]);
    }
  }
  return out;
}

const key = (board) => board.map((t) => t.join(",")).sort().join("|");

// Depth-first search with memory of seen boards. Returns the list of moves, or null if none is found in the budget.
export function solve(board, budget = 200000) {
  const seen = new Set(), path = [];
  let nodes = 0;
  function dfs(b) {
    if (isSolved(b)) return true;
    if (++nodes > budget) return false;
    const k = key(b);
    if (seen.has(k)) return false;
    seen.add(k);
    // Prefer pours that complete a tube or land on the same colour, which finds short solutions faster.
    const ms = moves(b).sort((x, y) => score(b, y) - score(b, x));
    for (const [a, c] of ms) {
      path.push([a, c]);
      if (dfs(pour(b, a, c).board)) return true;
      path.pop();
    }
    return false;
  }
  return dfs(board) ? path.slice() : null;
}

function score(b, [a, c]) {
  const to = b[c], run = topRun(b[a]);
  let s = to.length ? 2 : 0;
  if (to.length + run === CAP && to.every((x) => x === top(b[a]))) s += 3;
  if (run === b[a].length) s -= 1;
  return s;
}

// Deal a level: shuffle every ball, add the empty tubes, and keep only boards the solver can finish that are not already half-solved.
export function deal(level) {
  return dealWith(levelSpec(level), rng(level * 7919 + 13), `level ${level}`);
}

// The daily puzzle: the same board for everyone on the same day, with 7 to 9 colours.
export function dailySpec(day) {
  return { colors: 7 + (((day % 3) + 3) % 3), empty: 2 };
}
export function dealDaily(day) {
  return dealWith(dailySpec(day), rng(day * 104729 + 1000003), `daily puzzle ${day}`);
}

function dealWith({ colors, empty }, r, name) {
  for (let attempt = 0; attempt < 400; attempt++) {
    const balls = [];
    for (let c = 0; c < colors; c++) for (let i = 0; i < CAP; i++) balls.push(c);
    for (let i = balls.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [balls[i], balls[j]] = [balls[j], balls[i]]; }
    const board = [];
    for (let c = 0; c < colors; c++) board.push(balls.slice(c * CAP, c * CAP + CAP));
    for (let e = 0; e < empty; e++) board.push([]);
    if (board.some((t) => t.length && t.every((x) => x === t[0]))) continue;
    const sol = solve(board, 60000);
    if (sol && sol.length >= Math.min(colors * 2, 14)) return { board, par: sol.length };
  }
  throw new Error(`Could not deal ${name}`);
}

export function hint(board) {
  const sol = solve(board, 120000);
  return sol && sol.length ? sol[0] : null;
}

// Hints that follow one full solution. Solving again from scratch after every move can suggest
// undoing the last move, so a player who keeps pressing Hint could go round in circles. The
// planner keeps the solution it found and returns its next move while the board is still on that
// path (also after Undo back to an earlier step); it plans again only when the player leaves it.
export function hintPlanner(budget = 120000) {
  const exact = (b) => b.map((t) => t.join(",")).join("|");
  let plan = null;
  return function nextHint(board) {
    if (plan) {
      const i = plan.states.indexOf(exact(board));
      if (i !== -1) return plan.moves[i];
    }
    const sol = solve(board, budget);
    if (!sol || !sol.length) { plan = null; return null; }
    const states = [];
    let b = board;
    for (const [a, c] of sol) { states.push(exact(b)); b = pour(b, a, c).board; }
    plan = { states, moves: sol };
    return sol[0];
  };
}
