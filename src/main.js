import { ROWS, COLS, CELL, createGrid, start, goal } from "./grid.js";

const canvas = document.getElementById("board");
const ctx = canvas.getContext("2d");
let grid = createGrid();

function drawCell(r, c, warna) {
  ctx.fillStyle = warna;
  ctx.fillRect(c * CELL, r * CELL, CELL, CELL);
  ctx.strokeStyle = "#ccc";
  ctx.strokeRect(c * CELL, r * CELL, CELL, CELL);
}

function draw() {
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      drawCell(r, c, grid[r][c] === 1 ? "#333" : "#fff");
    }
  }
  drawCell(start[0], start[1], "#4caf50"); // Start hijau
  drawCell(goal[0], goal[1], "#e91e63");   // Goal merah
}

canvas.addEventListener("click", (e) => {
  const kotak = canvas.getBoundingClientRect();
  const c = Math.floor((e.clientX - kotak.left) / CELL);
  const r = Math.floor((e.clientY - kotak.top) / CELL);

  const adalahStart = r === start[0] && c === start[1];
  const adalahGoal = r === goal[0] && c === goal[1];
  if (adalahStart || adalahGoal) return; // S dan G tidak boleh jadi tembok

  grid[r][c] = grid[r][c] === 1 ? 0 : 1; // balik: kosong <-> tembok
  draw();
});

document.getElementById("btnReset").addEventListener("click", () => {
  grid = createGrid();
  draw();
});

draw();