import { biaya } from "./grid.js";
import { astar } from "./algorithms.js";

// Total cost of a path (the start cell itself is free).
export function pathCost(grid, path) {
  let total = 0;
  for (let i = 1; i < path.length; i++) {
    total += biaya(grid[path[i][0]][path[i][1]]);
  }
  return total;
}

// rivalAlgorithm: a search function (bfs / dfs / astar), or null for solo play.
export function createGame(grid, start, goal, rivalAlgorithm = null) {
  const best = astar(grid, start, goal);
  const game = {
    pos: [...start],
    trail: [[...start]],     // every cell the player has stepped on
    steps: 0,
    cost: 0,
    hints: 0,
    hintPath: null,          // cells shown by the last hint, cleared on the next move
    bestPath: best.path,
    bestCost: best.path.length > 0 ? pathCost(grid, best.path) : null,
    finished: false,
    started: false,          //  false during the countdown
    winner: null,            // "player" | "rival" | null
    rival: null,
    rivalTimer: null,
    lockedUntil: 0,          // race mode: time before the player may move again
  };

  if (rivalAlgorithm && game.bestCost !== null) {
    const rivalPath = rivalAlgorithm(grid, start, goal).path;
    game.rival = {
      path: rivalPath,
      index: 0,
      pos: [...start],
      trail: [[...start]],
      totalCost: pathCost(grid, rivalPath),
    };
  }
  return game;
}

// Try to move by (dr, dc). Returns true if the player actually moved.
export function tryMove(game, grid, goal, dr, dc) {
    if (game.finished || !game.started) return false;

    const r = game.pos[0] + dr;
    const c = game.pos[1] + dc;
    if (r < 0 || r >= grid.length || c < 0 || c >= grid[0].length) return false; // outside
    if (grid[r][c] === 1) return false;                                          // wall

    game.pos = [r, c];
    game.trail.push([r, c]);
    game.steps += 1;
    game.cost += biaya(grid[r][c]);
    game.hintPath = null;
    if (r === goal[0] && c === goal[1]) {
        game.finished = true;
        game.winner = "player";
    }
  return true;
}

// Show the best route from the player's current cell (costs 10% efficiency each).
export function showHint(game, grid, goal) {
  if (game.finished || !game.started) return;
  const result = astar(grid, game.pos, goal);
  game.hintPath = result.path.slice(1, -1);   // only the cells in between
  game.hints += 1;
}

// The next cell the rival will walk into, or null if it has none left.
export function rivalNextCell(game) {
  if (!game.rival) return null;
  return game.rival.path[game.rival.index + 1] || null;
}

// Move the rival one cell along its path.
export function stepRival(game, goal) {
  const rival = game.rival;
  const next = rivalNextCell(game);
  if (!rival || !next || game.finished) return false;

  rival.index += 1;
  rival.pos = next;
  rival.trail.push(next);
  if (next[0] === goal[0] && next[1] === goal[1]) {
    game.finished = true;
    game.winner = "rival";
  }
  return true;
}

// Efficiency = best cost / your cost, minus 10 points per hint used.
export function efficiency(game) {
  const raw = Math.min(100, Math.round((game.bestCost / game.cost) * 100));
  return Math.max(0, raw - 10 * game.hints);
}