export const ROWS = 20;
export const COLS = 20;
export const CELL = 30; // ukuran 1 sel (20 x 30 = 600 piksel)

export const start = [0, 0];
export const goal = [ROWS - 1, COLS - 1];

// 0 = jalan kosong, 1 = tembok
export function createGrid() {
  return Array.from({ length: ROWS }, () => Array(COLS).fill(0));
}

// 0 = kosong, 1 = tembok, 2 = kerumunan
export function biaya(nilaiSel) {
  return nilaiSel === 2 ? 5 : 1;
}