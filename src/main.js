import { ROWS, COLS, CELL, createGrid, start, goal, biaya } from "./grid.js";
import { bfs, dfs, astar } from "./algorithms.js";
import { artists, tambahArtis, hapusArtis, muatArtis, simpanArtis } from "./artists.js";
import { muatStudio, ambilHasil, setBentuk, unduhPng } from "./studio.js";

const canvas = document.getElementById("board");
const ctx = canvas.getContext("2d");
const info = document.getElementById("info");
let grid = createGrid();
let runId = 0;          // penanda animasi yang sedang berjalan
let pilihan = artists[0];
let alat = 1;           // 1 = tembok, 2 = kerumunan
let studioArtis = null; // artis yang sedang dibuka di studio

const delay = (ms) => new Promise((selesai) => setTimeout(selesai, ms));

function drawCell(r, c, warna) {
  ctx.fillStyle = warna;
  ctx.fillRect(c * CELL, r * CELL, CELL, CELL);
  ctx.strokeStyle = "#ccc";
  ctx.strokeRect(c * CELL, r * CELL, CELL, CELL);

  if (grid[r][c] === 2) {               // tanda kerumunan tetap terlihat
    ctx.font = `${CELL - 12}px serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("👥", c * CELL + CELL / 2, r * CELL + CELL / 2 + 1);
  }
}

function drawGoal() {
  const [r, c] = goal;
  const x = c * CELL;
  const y = r * CELL;
  drawCell(r, c, "#fce4ec");

  if (pilihan.hasil) {
    ctx.drawImage(pilihan.hasil, x, y, CELL, CELL);   // hasil dekorasi, apa adanya
  } else if (pilihan.img) {
    const img = pilihan.img;
    const s = Math.min(img.width, img.height);
    ctx.save();
    ctx.beginPath();
    ctx.arc(x + CELL / 2, y + CELL / 2, CELL / 2 - 2, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, x, y, CELL, CELL);
    ctx.restore();
  } else {
    ctx.font = `${CELL - 8}px serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(pilihan.emoji, x + CELL / 2, y + CELL / 2 + 1);
  }
}

function draw() {
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const warna = grid[r][c] === 1 ? "#333" : grid[r][c] === 2 ? "#ffe0b2" : "#fff";
      drawCell(r, c, warna);
    }
  }
  drawCell(start[0], start[1], "#4caf50"); // Start hijau
  drawGoal();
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
  info.textContent = `🎉 Sampai ke ${pilihan.name}! | Dikunjungi: ${visitedOrder.length} | Langkah: ${path.length - 1} | Biaya: ${hitungBiaya(path)}`;
}

// ---------- kanvas grid ----------
canvas.addEventListener("click", (e) => {
  const kotak = canvas.getBoundingClientRect();
  const c = Math.floor((e.clientX - kotak.left) / CELL);
  const r = Math.floor((e.clientY - kotak.top) / CELL);
  if (adalahStartAtauGoal(r, c)) return;

  runId++;                                       // hentikan animasi kalau sedang jalan
  grid[r][c] = grid[r][c] === alat ? 0 : alat;   // klik lagi = hapus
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
  const { img, stikers, url } = await ambilHasil();   // ← `url` sekarang ikut diambil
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