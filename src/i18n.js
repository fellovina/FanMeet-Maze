// Tiny translation helper: Indonesian (id) and English (en).
// Static HTML uses data-i18n="key" (text), data-i18n-html="key" (text with <b>),
// and data-i18n-placeholder="key". Dynamic text in JS uses t("key", { name: ... }).

const STRINGS = {
  id: {
    "tagline": "Temukan jalan menuju bias-mu!",
    "menu.play": "🎮 Main",
    "menu.watch": "👀 Lihat Proses Algoritma",
    "menu.studio": "🎨 Studio Dekorasi",
    "menu.avatar": "🧑‍🎤 Avatar Kamu",
    "menu.idol": "💃 Tampilan Idol",
    "idol.title": "💃 Tampilan Idol",
    "idol.pick": "Pilih idol di atas, lalu atur tampilannya di sini.",
    "idol.face": "Ukuran muka:",
    "idol.poster": "Poster foto di belakang idol (3D)",
    "idol.reset": "↩️ Kembalikan otomatis",
    "how.title": "📖 Cara main",
    "how.1": "Pilih bias-mu di bagian atas, itu tujuanmu.",
    "how.2": "Gerak pakai <b>panah</b> atau <b>WASD</b>.",
    "how.3": "Kerumunan 👥 memperlambat dan menguras biaya 5x.",
    "how.4": "Pilih rival untuk balapan, atau main santai tanpa rival.",
    "how.5": "💡 Hint membantu, tapi mengurangi efisiensi 10% tiap pakai.",
    "how.6": "Mau lihat cara algoritma mencari jalan? Pilih <b>Lihat Proses</b>.",
    "nav.menu": "🏠 Menu",
    "rival.none": "Tanpa rival (santai)",
    "rival.astar": "Rival: A* (jago)",
    "rival.bfs": "Rival: BFS",
    "rival.dfs": "Rival: DFS (muter-muter)",
    "play.start": "🎮 Main",
    "play.hint": "💡 Hint",
    "watch.bfs": "Cari Jalan (BFS)",
    "watch.dfs": "Cari Jalan (DFS)",
    "watch.astar": "Cari Jalan (A*)",
    "watch.speed": "Kecepatan:",
    "board.size": "Ukuran:",
    "board.level": "Tingkat:",
    "board.easy": "Mudah",
    "board.medium": "Sedang",
    "board.hard": "Sulit",
    "board.random": "🎲 Acak rintangan",
    "board.reset": "Reset",
    "board.view3d": "🧊 Tampilan 3D",
    "board.view2d": "🖼️ Tampilan 2D",
    "board.tool": "Alat gambar:",
    "board.wall": "█ Tembok",
    "board.crowd": "👥 Kerumunan",
    "win.again": "🔁 Main lagi",
    "win.title": "🎉 Congratz!",
    "win.lose": "😭 Rival sampai duluan!",
    "win.stats": "Biaya {cost} (terbaik {best}) • Efisiensi {eff}%",
    "win.statsLose": "Biaya rival {rival} • Jalur terbaik {best}",
    "studio.title": "🎨 Studio Dekorasi",
    "studio.namePlaceholder": "Nama artis",
    "studio.add": "+ Tambah artis",
    "studio.delete": "🗑️ Hapus bias terpilih",
    "studio.edit": "✏️ Edit bias terpilih",
    "studio.round": "⚪ Bulat",
    "studio.square": "▢ Kotak",
    "studio.save": "💾 Simpan & pakai sebagai goal",
    "studio.download": "⬇️ Unduh PNG",
    "studio.stickerSize": "Ukuran stiker:",
    "studio.stickerRotate": "Putar stiker:",
    "studio.stickerDelete": "🗑️ Hapus stiker",
    "studio.minOne": "Minimal harus ada 1 artis ya 😅",
    "studio.noPhoto": "Artis ini belum punya foto. Upload dulu ya 📷",
    "studio.clickEdit": "Klik 'Edit bias terpilih' dulu ya ✏️",
    "studio.saved": "✅ Dekorasi {name} disimpan! Goal sudah berubah.",
    "avatar.title": "🧑‍🎤 Avatar Kamu",
    "avatar.saved": "Pilihanmu tersimpan otomatis ✨",
    "avatar.skin": "Warna kulit",
    "avatar.hairStyle": "Gaya rambut",
    "avatar.hair": "Warna rambut",
    "avatar.outfit": "Baju",
    "avatar.accessory": "Aksesori",
    "hair.short": "Pendek",
    "hair.long": "Panjang",
    "hair.bun": "Cepol",
    "hair.twin": "Kuncir dua",
    "hair.bald": "Botak",
    "acc.none": "Tanpa",
    "acc.ribbon": "🎀 Pita",
    "acc.crown": "👑 Mahkota",
    "acc.glasses": "🕶️ Kacamata",
    "acc.cap": "🧢 Topi",
    "info.noPath": "Tidak ada jalur! 😢",
    "info.arrived": "🎉 Sampai ke {name}! | Dikunjungi: {visited} | Langkah: {steps} | Biaya: {cost}",
    "info.rivalWon": "😭 Rival sampai duluan! Biaya rival: {rival} | Jalur terbaik: {best}. Coba lagi!",
    "info.beatRival": "🏆 Kamu menang lawan rival! Biayamu: {cost} | Terbaik (A*): {best} | Hint: {hints} | Efisiensi: {eff}%",
    "info.reachedSolo": "🎉 Sampai ke {name}! Biayamu: {cost} | Terbaik (A*): {best} | Hint: {hints} | Efisiensi: {eff}%",
    "info.race": "🏁 Balapan!",
    "info.solo": "🎮 Pakai panah / WASD!",
    "info.progress": "{label} Langkah: {steps} | Biaya: {cost} | Hint: {hints}",
    "info.getReady": "🏁 Bersiap...",
    "info.impossible": "Level ini tidak mungkin diselesaikan 😢 Buka dulu jalan ke idol-nya ya.",
    "info.hintOnly": "Hint hanya ada saat bermain 🎮 Klik Main dulu ya.",
    "info.meet": "💖 Kenalan dulu dengan {name}...",
  },
  en: {
    "tagline": "Find your way to your bias!",
    "menu.play": "🎮 Play",
    "menu.watch": "👀 Watch the Algorithms",
    "menu.studio": "🎨 Decoration Studio",
    "menu.avatar": "🧑‍🎤 Your Avatar",
    "menu.idol": "💃 Idol Look",
    "idol.title": "💃 Idol Look",
    "idol.pick": "Pick an idol above, then set their look here.",
    "idol.face": "Face size:",
    "idol.poster": "Photo poster behind the idol (3D)",
    "idol.reset": "↩️ Back to automatic",
    "how.title": "📖 How to play",
    "how.1": "Pick your bias at the top. That's your goal.",
    "how.2": "Move with the <b>arrow keys</b> or <b>WASD</b>.",
    "how.3": "Crowds 👥 slow you down and cost 5x.",
    "how.4": "Pick a rival to race, or play relaxed with no rival.",
    "how.5": "💡 Hints help, but cost 10% efficiency each.",
    "how.6": "Curious how algorithms find a path? Choose <b>Watch the Algorithms</b>.",
    "nav.menu": "🏠 Menu",
    "rival.none": "No rival (relaxed)",
    "rival.astar": "Rival: A* (pro)",
    "rival.bfs": "Rival: BFS",
    "rival.dfs": "Rival: DFS (wanders around)",
    "play.start": "🎮 Start",
    "play.hint": "💡 Hint",
    "watch.bfs": "Find Path (BFS)",
    "watch.dfs": "Find Path (DFS)",
    "watch.astar": "Find Path (A*)",
    "watch.speed": "Speed:",
    "board.size": "Size:",
    "board.level": "Level:",
    "board.easy": "Easy",
    "board.medium": "Medium",
    "board.hard": "Hard",
    "board.random": "🎲 Random obstacles",
    "board.reset": "Reset",
    "board.view3d": "🧊 3D view",
    "board.view2d": "🖼️ 2D view",
    "board.tool": "Draw tool:",
    "board.wall": "█ Wall",
    "board.crowd": "👥 Crowd",
    "win.again": "🔁 Play again",
    "win.title": "🎉 Congratz!",
    "win.lose": "😭 The rival got there first!",
    "win.stats": "Cost {cost} (best {best}) • Efficiency {eff}%",
    "win.statsLose": "Rival cost {rival} • Best path {best}",
    "studio.title": "🎨 Decoration Studio",
    "studio.namePlaceholder": "Artist name",
    "studio.add": "+ Add artist",
    "studio.delete": "🗑️ Delete selected bias",
    "studio.edit": "✏️ Edit selected bias",
    "studio.round": "⚪ Round",
    "studio.square": "▢ Square",
    "studio.save": "💾 Save & use as goal",
    "studio.download": "⬇️ Download PNG",
    "studio.stickerSize": "Sticker size:",
    "studio.stickerRotate": "Rotate sticker:",
    "studio.stickerDelete": "🗑️ Delete sticker",
    "studio.minOne": "You need at least 1 artist 😅",
    "studio.noPhoto": "This artist has no photo yet. Upload one first 📷",
    "studio.clickEdit": "Click 'Edit selected bias' first ✏️",
    "studio.saved": "✅ {name}'s decoration saved! The goal has changed.",
    "avatar.title": "🧑‍🎤 Your Avatar",
    "avatar.saved": "Your choices are saved automatically ✨",
    "avatar.skin": "Skin tone",
    "avatar.hairStyle": "Hairstyle",
    "avatar.hair": "Hair color",
    "avatar.outfit": "Outfit",
    "avatar.accessory": "Accessory",
    "hair.short": "Short",
    "hair.long": "Long",
    "hair.bun": "Bun",
    "hair.twin": "Pigtails",
    "hair.bald": "Bald",
    "acc.none": "None",
    "acc.ribbon": "🎀 Ribbon",
    "acc.crown": "👑 Crown",
    "acc.glasses": "🕶️ Glasses",
    "acc.cap": "🧢 Cap",
    "info.noPath": "No path! 😢",
    "info.arrived": "🎉 Reached {name}! | Visited: {visited} | Steps: {steps} | Cost: {cost}",
    "info.rivalWon": "😭 The rival got there first! Rival cost: {rival} | Best path: {best}. Try again!",
    "info.beatRival": "🏆 You beat the rival! Your cost: {cost} | Best (A*): {best} | Hints: {hints} | Efficiency: {eff}%",
    "info.reachedSolo": "🎉 Reached {name}! Your cost: {cost} | Best (A*): {best} | Hints: {hints} | Efficiency: {eff}%",
    "info.race": "🏁 Race!",
    "info.solo": "🎮 Use arrows / WASD!",
    "info.progress": "{label} Steps: {steps} | Cost: {cost} | Hints: {hints}",
    "info.getReady": "🏁 Get ready...",
    "info.impossible": "This level can't be solved 😢 Open a path to the idol first.",
    "info.hintOnly": "Hints only work while playing 🎮 Click Start first.",
    "info.meet": "💖 Say hi to {name} first...",
  },
};

const STORAGE_KEY = "fanmeet-lang";
let lang = "id";
try {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === "id" || saved === "en") lang = saved;
} catch (err) {
  // no localStorage: stay on the default language
}

const listeners = [];

export function getLang() {
  return lang;
}

// Look up a string; {name}-style placeholders are filled from `params`.
export function t(key, params = {}) {
  const text = STRINGS[lang][key] ?? STRINGS.id[key] ?? key;
  return text.replace(/\{(\w+)\}/g, (match, name) => (params[name] ?? match));
}

// Fill every element of the static HTML that has a data-i18n* attribute.
export function applyTexts() {
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  document.querySelectorAll("[data-i18n-html]").forEach((el) => {
    el.innerHTML = t(el.dataset.i18nHtml);          // our own constant strings only
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    el.placeholder = t(el.dataset.i18nPlaceholder);
  });
  document.querySelectorAll("#langSwitch button").forEach((button) => {
    button.classList.toggle("aktif", button.dataset.lang === lang);
  });
}

export function setLang(next) {
  if (next !== "id" && next !== "en") return;
  lang = next;
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch (err) {
    // not saved, still works for this visit
  }
  applyTexts();
  listeners.forEach((fn) => fn());
}

// Register a function to call after the language changed.
export function onLangChange(fn) {
  listeners.push(fn);
}
