import { simpanSemua, muatSemua } from "./storage.js";

export const artists = [
  { name: "Bias A", emoji: "🎤", img: null },
  { name: "Bias B", emoji: "💃", img: null },
  { name: "Bias C", emoji: "🎸", img: null },
];

export function tambahArtis(nama, file, selesai) {
  const artis = { name: nama || "Artis baru", emoji: "⭐", img: null, file: file || null };
  artists.push(artis);

  if (!file) {
    selesai(artis);
    return;
  }
  const img = new Image();
  img.onload = () => {
    artis.img = img;
    selesai(artis);
  };
  img.src = URL.createObjectURL(file);
}

export function hapusArtis(artis) {
  const i = artists.indexOf(artis);
  if (i === -1) return;
  if (artis.img) URL.revokeObjectURL(artis.img.src);
  artists.splice(i, 1);
}

// ---------- penyimpanan permanen ----------
function muatGambar(src) {
  return new Promise((selesai) => {
    const img = new Image();
    img.onload = () => selesai(img);
    img.onerror = () => selesai(null);
    img.src = src;
  });
}

function keRecord(a, i) {
  return {
    id: i,                         // id = urutan, supaya urutan menu terjaga
    name: a.name,
    emoji: a.emoji,
    file: a.file || null,          // foto asli
    hasilUrl: a.hasilUrl || null,  // hasil dekorasi (PNG dalam bentuk teks)
    stikers: a.stikers || [],
    look: a.look || null,          // idol look chosen in the Idol Look screen
  };
}

async function dariRecord(rec) {
  const artis = {
    name: rec.name,
    emoji: rec.emoji,
    img: null,
    file: rec.file,
    hasil: null,
    hasilUrl: rec.hasilUrl,
    stikers: rec.stikers,
    look: rec.look || null,
  };
  if (rec.file) artis.img = await muatGambar(URL.createObjectURL(rec.file));
  if (rec.hasilUrl) artis.hasil = await muatGambar(rec.hasilUrl);
  return artis;
}

export async function simpanArtis() {
  try {
    await simpanSemua(artists.map(keRecord));
  } catch (err) {
    console.warn("Gagal menyimpan:", err);   // aplikasi tetap jalan walau gagal simpan
  }
}

export async function muatArtis() {
  try {
    const records = await muatSemua();
    if (records.length === 0) return;        // belum pernah menyimpan → pakai bawaan
    const hasil = [];
    for (const rec of records) hasil.push(await dariRecord(rec));
    artists.splice(0, artists.length, ...hasil);
  } catch (err) {
    console.warn("Gagal memuat data tersimpan:", err);
  }
}