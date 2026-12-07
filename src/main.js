import { ROWS, COLS, CELL, createGrid, start, goal } from "./grid.js";
import { bfs, dfs, astar} from "./algorithms.js";

const canvas = document.getElementById("board");
const ctx = canvas.getContext("2d");
const info = document.getElementById("info");
let grid = createGrid();
let runId = 0; // penanda animasi yang sedang berjalan

const delay = (ms) => new Promise((selesai) => setTimeout(selesai, ms));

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

function adalahStartAtauGoal(r, c) {
  return (r === start[0] && c === start[1]) || (r === goal[0] && c === goal[1]);
}

async function jalankan(cari) {
  const id = ++runId;      // animasi lama otomatis dibatalkan
  draw();                  // bersihkan warna dari pencarian sebelumnya
  info.textContent = "";

  const { visitedOrder, path } = cari(grid, start, goal);

  // Tahap 1: riak biru
  for (const [r, c] of visitedOrder) {
    if (id !== runId) return; // dibatalkan (klik/reset)
    if (!adalahStartAtauGoal(r, c)) drawCell(r, c, "#90caf9");
    await delay(15);
  }

  if (path.length === 0) {
    info.textContent = "Tidak ada jalur! 😢";
    return;
  }

  // Tahap 2: jalur kuning
  for (const [r, c] of path) {
    if (id !== runId) return;
    if (!adalahStartAtauGoal(r, c)) drawCell(r, c, "#ffeb3b");
    await delay(40);
  }
  info.textContent = `Sel dikunjungi: ${visitedOrder.length} | Panjang jalur: ${path.length - 1} langkah`;
}

canvas.addEventListener("click", (e) => {
  const kotak = canvas.getBoundingClientRect();
  const c = Math.floor((e.clientX - kotak.left) / CELL);
  const r = Math.floor((e.clientY - kotak.top) / CELL);
  if (adalahStartAtauGoal(r, c)) return;

  runId++;                                // hentikan animasi kalau sedang jalan
  grid[r][c] = grid[r][c] === 1 ? 0 : 1;
  info.textContent = "";
  draw();
});

document.getElementById("btnBfs").addEventListener("click", () => jalankan(bfs));
document.getElementById("btnDfs").addEventListener("click", () => jalankan(dfs));
document.getElementById("btnAstar").addEventListener("click", () => jalankan(astar));

document.getElementById("btnReset").addEventListener("click", () => {
  runId++;
  grid = createGrid();
  info.textContent = "";
  draw();
});

draw();