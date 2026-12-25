export const start = [0, 0];

const BOARD_PIXELS = 600;                    // the canvas is 600 x 600
export const GRID_SIZES = [10, 12, 15, 20, 25, 30];   // all divide 600 evenly

// These are "live bindings": when setGridSize() changes them, every file that
// imports them sees the new value automatically.
export let ROWS = 20;
export let COLS = 20;
export let CELL = BOARD_PIXELS / 20;
export let goal = [ROWS - 1, COLS - 1];

export function setGridSize(size) {
  ROWS = size;
  COLS = size;
  CELL = BOARD_PIXELS / size;
  goal = [ROWS - 1, COLS - 1];
}

// 0 = empty, 1 = wall, 2 = crowd
export function createGrid() {
  return Array.from({ length: ROWS }, () => Array(COLS).fill(0));
}

export function biaya(nilaiSel) {
  return nilaiSel === 2 ? 5 : 1;
}