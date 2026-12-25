import { createGrid, start, goal, biaya } from "./grid.js";
import { bfs, dfs, astar } from "./algorithms.js";
import { artists, tambahArtis, hapusArtis, muatArtis, simpanArtis } from "./artists.js";
import { muatStudio, ambilHasil, setBentuk, unduhPng } from "./studio.js";
import { createView2D } from "./view2d.js";

const canvas = document.getElementById("board");
const view = createView2D(canvas);
const info = document.getElementById("info");
let grid = createGrid();
let runId = 0;          // penanda animasi yang sedang berjalan
let pilihan = artists[0];
let alat = 1;           // 1 = tembok, 2 = kerumunan
let studioArtis = null; // artis yang sedang dibuka di studio

const delay = (ms) => new Promise((selesai) => setTimeout(selesai, ms));

const speedSlider = document.getElementById("speedSlider");

// slider right = faster: value 100 -> 5 ms, value 1 -> 104 ms per step
function stepDelay() {
  return 105 - Number(speedSlider.value);
}

// thin wrapper so the rest of this file stays the same
function draw() {
  view.render(grid, pilihan);
}

function adalahStartAtauGoal(r, c) {
  return (r === start[0] && c === start[1]) || (r === goal[0] && c === goal[1]);
}

function hitungBiaya(path) {
  let total = 0;
  for (let i = 1; i < path.length; i++) {
    total += biaya(grid[path[i][0]][path[i][1]]);
  }
  return total;
}

async function jalankan(cari) {
  const id = ++runId;      // animasi lama otomatis dibatalkan
  draw();                  // bersihkan warna dari pencarian sebelumnya
  info.textContent = "";

  const { visitedOrder, path } = cari(grid, start, goal);

  // Tahap 1: riak biru
  for (const [r, c] of visitedOrder) {
    if (id !== runId) return; // dibatalkan (klik/reset)
    if (!adalahStartAtauGoal(r, c)) view.markCell(grid, r, c, "#90caf9");
    await delay(stepDelay());
  }

  if (path.length === 0) {
    info.textContent = "Tidak ada jalur! 😢";
    return;
  }

  // Tahap 2: jalur kuning
  for (const [r, c] of path) {
    if (id !== runId) return;
    if (!adalahStartAtauGoal(r, c)) view.markCell(grid, r, c, "#ffeb3b");
    await delay(stepDelay() * 2);   // path animation is a bit slower for effect
  }
  info.textContent = `🎉 Sampai ke ${pilihan.name}! | Dikunjungi: ${visitedOrder.length} | Langkah: ${path.length - 1} | Biaya: ${hitungBiaya(path)}`;
}

// ---------- painting on the grid (click or drag) ----------
let isDrawing = false;
let paintValue = 1; // value written while dragging: 0 = erase, otherwise the tool

function paintCell({ row, col }) {
  if (adalahStartAtauGoal(row, col)) return;      // start and goal stay free
  if (grid[row][col] === paintValue) return;      // nothing changes, skip redraw
  runId++;                                        // cancel a running animation
  grid[row][col] = paintValue;
  info.textContent = "";
  draw();
}

canvas.addEventListener("pointerdown", (e) => {
  const cell = view.getCellFromEvent(e);
  if (!cell || adalahStartAtauGoal(cell.row, cell.col)) return;

  isDrawing = true;
  canvas.setPointerCapture(e.pointerId);
  // clicking a cell that already holds the current tool = erase mode
  paintValue = grid[cell.row][cell.col] === alat ? 0 : alat;
  paintCell(cell);
});

canvas.addEventListener("pointermove", (e) => {
  if (!isDrawing) return;
  const cell = view.getCellFromEvent(e);
  if (cell) paintCell(cell);
});

function stopDrawing() {
  isDrawing = false;
}
canvas.addEventListener("pointerup", stopDrawing);
canvas.addEventListener("pointercancel", stopDrawing);

// ---------- algorithm buttons ----------
document.getElementById("btnBfs").addEventListener("click", () => jalankan(bfs));
document.getElementById("btnDfs").addEventListener("click", () => jalankan(dfs));
document.getElementById("btnAstar").addEventListener("click", () => jalankan(astar));

document.getElementById("btnReset").addEventListener("click", () => {
  runId++;
  grid = createGrid();
  info.textContent = "";
  draw();
});

// ---------- alat gambar ----------
const btnTembok = document.getElementById("alatTembok");
const btnKerumunan = document.getElementById("alatKerumunan");

btnTembok.addEventListener("click", () => {
  alat = 1;
  btnTembok.classList.add("aktif");
  btnKerumunan.classList.remove("aktif");
});
btnKerumunan.addEventListener("click", () => {
  alat = 2;
  btnKerumunan.classList.add("aktif");
  btnTembok.classList.remove("aktif");
});

// ---------- menu artis ----------
const bar = document.getElementById("artistBar");

function renderMenu() {
  bar.innerHTML = "";
  for (const a of artists) {
    const tombol = document.createElement("button");
    tombol.textContent = `${a.hasil ? "🎨" : a.img ? "🖼️" : a.emoji} ${a.name}`;
    if (a === pilihan) tombol.classList.add("aktif");
    tombol.addEventListener("click", () => {
      pilihan = a;
      runId++;
      info.textContent = "";
      draw();
      renderMenu();
    });
    bar.appendChild(tombol);
  }
}

document.getElementById("btnTambah").addEventListener("click", () => {
  const namaInput = document.getElementById("namaArtis");
  const fotoInput = document.getElementById("fotoArtis");
  tambahArtis(namaInput.value.trim(), fotoInput.files[0], (artis) => {
    pilihan = artis;
    runId++;
    draw();
    renderMenu();
    simpanArtis();
  });
  namaInput.value = "";
  fotoInput.value = "";
});

document.getElementById("btnHapus").addEventListener("click", () => {
  if (artists.length <= 1) {
    info.textContent = "Minimal harus ada 1 artis ya 😅";
    return;
  }
  hapusArtis(pilihan);
  pilihan = artists[0];
  simpanArtis();
  runId++;
  info.textContent = "";
  draw();
  renderMenu();
});

// ---------- studio dekorasi ----------
const btnBulat = document.getElementById("bentukBulat");
const btnKotak = document.getElementById("bentukKotak");

document.getElementById("btnEditStudio").addEventListener("click", () => {
  if (!pilihan.img) {
    info.textContent = "Artis ini belum punya foto. Upload dulu ya 📷";
    return;
  }
  studioArtis = pilihan;
  muatStudio(pilihan.img, pilihan.stikers);
});

document.getElementById("btnPakaiGoal").addEventListener("click", async () => {
  if (!studioArtis) {
    info.textContent = "Klik 'Edit bias terpilih' dulu ya ✏️";
    return;
  }
  const { img, stikers, url } = await ambilHasil();
  studioArtis.hasil = img;
  studioArtis.hasilUrl = url;
  studioArtis.stikers = stikers;
  simpanArtis();
  runId++;
  draw();
  renderMenu();
  info.textContent = `✅ Dekorasi ${studioArtis.name} disimpan! Goal sudah berubah.`;
});

btnBulat.addEventListener("click", () => {
  setBentuk("bulat");
  btnBulat.classList.add("aktif");
  btnKotak.classList.remove("aktif");
});
btnKotak.addEventListener("click", () => {
  setBentuk("kotak");
  btnKotak.classList.add("aktif");
  btnBulat.classList.remove("aktif");
});

document.getElementById("btnUnduh").addEventListener("click", () => unduhPng(pilihan.name));

// ---------- mulai ----------
async function mulai() {
  renderMenu();
  draw();                  // tampilkan dulu versi bawaan
  await muatArtis();       // lalu ambil data tersimpan
  pilihan = artists[0];
  renderMenu();
  draw();
}
mulai();