const studio = document.getElementById("studio");
const sctx = studio.getContext("2d");
const SIZE = studio.width;
const MARGIN = 10;

const DAFTAR_STIKER = ["🎀", "👑", "⭐", "💖", "✨", "🌸", "🎤", "😎", "🐰"];

let gambar = null;
let bentuk = "bulat";
let stickers = [];        // { emoji, x, y, size, rot }
let terpilih = -1;
let sedangDrag = false;
let selisihX = 0;
let selisihY = 0;

const sliderUkuran = document.getElementById("ukuranStiker");
const sliderPutar = document.getElementById("putarStiker");
const palet = document.getElementById("paletStiker");

export function setBentuk(b) {
  bentuk = b;
  render();
}

// Muat foto asli + daftar stiker yang pernah disimpan (kalau ada)
export function muatStudio(img, stikerTersimpan) {
  gambar = img;
  stickers = (stikerTersimpan || []).map((s) => ({ ...s }));
  terpilih = -1;
  render();
}

export function render(untukEkspor = false) {
  sctx.clearRect(0, 0, SIZE, SIZE);        // dibersihkan = TRANSPARAN

  if (gambar) {
    sctx.save();
    sctx.beginPath();
    if (bentuk === "bulat") {
      sctx.arc(SIZE / 2, SIZE / 2, SIZE / 2 - MARGIN, 0, Math.PI * 2);
    } else {
      sctx.roundRect(MARGIN, MARGIN, SIZE - 2 * MARGIN, SIZE - 2 * MARGIN, 30);
    }
    sctx.clip();
    const s = Math.min(gambar.width, gambar.height);
    sctx.drawImage(
      gambar,
      (gambar.width - s) / 2, (gambar.height - s) / 2, s, s,
      MARGIN, MARGIN, SIZE - 2 * MARGIN, SIZE - 2 * MARGIN
    );
    sctx.restore();
  }

  sctx.textAlign = "center";
  sctx.textBaseline = "middle";
  stickers.forEach((st, i) => {
    sctx.save();
    sctx.translate(st.x, st.y);                    // pindah titik nol ke pusat stiker
    sctx.rotate((st.rot * Math.PI) / 180);         // putar
    sctx.font = `${st.size}px serif`;
    sctx.fillText(st.emoji, 0, 0);

    if (!untukEkspor && i === terpilih) {
      sctx.setLineDash([6, 4]);
      sctx.strokeStyle = "#db2777";
      sctx.lineWidth = 2;
      sctx.strokeRect(-st.size / 2, -st.size / 2, st.size, st.size);
      sctx.setLineDash([]);
    }
    sctx.restore();
  });
}

// Ambil hasil dekorasi sebagai gambar + salinan daftar stikernya
export function ambilHasil() {
  render(true);
  const url = studio.toDataURL("image/png");
  render(false);
  return new Promise((selesai) => {
    const img = new Image();
    img.onload = () => selesai({ img, url, stikers: stickers.map((s) => ({ ...s })) });
    img.src = url;
  });
}

export function unduhPng(nama) {
  const aman = (nama || "bias").replace(/[^a-zA-Z0-9 _-]/g, "");
  render(true);
  const url = studio.toDataURL("image/png");
  render(false);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${aman}.png`;
  a.click();
}

// ---------- stiker ----------
function pilihStiker(i) {
  terpilih = i;
  if (i !== -1) {
    sliderUkuran.value = stickers[i].size;
    sliderPutar.value = stickers[i].rot;
  }
}

function hapusTerpilih() {
  if (terpilih === -1) return;
  stickers.splice(terpilih, 1);
  terpilih = -1;
  render();
}

for (const emoji of DAFTAR_STIKER) {
  const tombol = document.createElement("button");
  tombol.textContent = emoji;
  tombol.addEventListener("click", () => {
    stickers.push({ emoji, x: SIZE / 2, y: SIZE / 2, size: 70, rot: 0 });
    pilihStiker(stickers.length - 1);
    render();
  });
  palet.appendChild(tombol);
}

sliderUkuran.addEventListener("input", () => {
  if (terpilih === -1) return;
  stickers[terpilih].size = Number(sliderUkuran.value);
  render();
});

sliderPutar.addEventListener("input", () => {
  if (terpilih === -1) return;
  stickers[terpilih].rot = Number(sliderPutar.value);
  render();
});

document.getElementById("btnHapusStiker").addEventListener("click", hapusTerpilih);

document.addEventListener("keydown", (e) => {
  if (e.key !== "Delete" && e.key !== "Backspace") return;
  if (e.target.matches("input[type=text]")) return;   // jangan ganggu saat mengetik nama
  if (terpilih === -1) return;
  e.preventDefault();
  hapusTerpilih();
});

// ---------- geser dengan mouse/jari ----------
function posisi(e) {
  const kotak = studio.getBoundingClientRect();
  return {
    x: (e.clientX - kotak.left) * (SIZE / kotak.width),
    y: (e.clientY - kotak.top) * (SIZE / kotak.height),
  };
}

function cariStiker(x, y) {
  for (let i = stickers.length - 1; i >= 0; i--) {
    const st = stickers[i];
    // putar balik titik klik ke "dunia" stiker yang belum miring
    const a = (-st.rot * Math.PI) / 180;
    const dx = x - st.x;
    const dy = y - st.y;
    const lx = dx * Math.cos(a) - dy * Math.sin(a);
    const ly = dx * Math.sin(a) + dy * Math.cos(a);
    if (Math.abs(lx) <= st.size / 2 && Math.abs(ly) <= st.size / 2) return i;
  }
  return -1;
}

studio.addEventListener("pointerdown", (e) => {
  const p = posisi(e);
  pilihStiker(cariStiker(p.x, p.y));
  if (terpilih !== -1) {
    sedangDrag = true;
    selisihX = p.x - stickers[terpilih].x;
    selisihY = p.y - stickers[terpilih].y;
    studio.setPointerCapture(e.pointerId);
  }
  render();
});

studio.addEventListener("pointermove", (e) => {
  if (!sedangDrag) return;
  const p = posisi(e);
  stickers[terpilih].x = p.x - selisihX;
  stickers[terpilih].y = p.y - selisihY;
  render();
});

studio.addEventListener("pointerup", () => {
  sedangDrag = false;
});