import { ROWS, COLS, start, goal, createGrid } from "./grid.js";
import { astar } from "./algorithms.js";

// Share of cells that become walls / crowds for each difficulty.
const DIFFICULTIES = {
  easy: { walls: 0.12, crowds: 0.08 },
  medium: { walls: 0.22, crowds: 0.14 },
  hard: { walls: 0.3, crowds: 0.18 },
};

function isStartOrGoal(r, c) {
  return (r === start[0] && c === start[1]) || (r === goal[0] && c === goal[1]);
}

// Scatter random walls and crowds, and keep only boards where the goal is reachable.
export function generateLevel(difficulty = "medium") {
  const { walls, crowds } = DIFFICULTIES[difficulty] || DIFFICULTIES.medium;

  for (let attempt = 0; attempt < 100; attempt++) {
    const grid = createGrid();
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (isStartOrGoal(r, c)) continue;      // start and goal stay free
        const roll = Math.random();
        if (roll < walls) grid[r][c] = 1;
        else if (roll < walls + crowds) grid[r][c] = 2;
      }
    }
    if (astar(grid, start, goal).path.length > 0) return grid;   // solvable!
  }
  return createGrid();   // fallback: empty board (should almost never happen)
}