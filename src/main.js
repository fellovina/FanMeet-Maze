import { createGrid, start, goal, biaya, GRID_SIZES, setGridSize } from "./grid.js";
import { bfs, dfs, astar } from "./algorithms.js";
import { artists, tambahArtis, hapusArtis, muatArtis, simpanArtis } from "./artists.js";
import { muatStudio, ambilHasil, setBentuk, unduhPng } from "./studio.js";
import { createView2D } from "./view2d.js";
import { createView3D } from "./view3d.js";
import { avatar, loadAvatar } from "./avatar.js";
import { initAvatarCreator } from "./avatarCreator.js";
import { initIdolEditor } from "./idolEditor.js";
import { generateLevel } from "./levels.js";
import { t, setLang, applyTexts, onLangChange } from "./i18n.js";

import {
  createGame, tryMove, showHint, stepRival, rivalNextCell, efficiency,
} from "./game.js";

const canvas = document.getElementById("board");
const view2d = createView2D(canvas);
const view3d = createView3D(document.getElementById("board3d"));
let is3D = false;
let view = view2d;      // "view" always points to the view that is on screen

// the player's saved look, shared by the 2D view, the 3D view and the creator
loadAvatar();
view3d.setAvatar(avatar);
initAvatarCreator(() => {
  view3d.setAvatar(avatar);
  draw();
});

const info = document.getElementById("info");
const studioInfo = document.getElementById("studioInfo");
let grid = createGrid();
let runId = 0;          // penanda animasi yang sedang berjalan
let pilihan = artists[0];
let alat = 1;           // 1 = tembok, 2 = kerumunan
let studioArtis = null; // artis yang sedang dibuka di studio
let game = null;        // null = visualizer mode, object = game in progress
let idolEditor = null;   // the Idol Look screen (created further down)
let focusId = 0;        // bumps whenever a camera shot must be cancelled
const winOverlay = document.getElementById("winOverlay");
const winTitle = document.getElementById("winTitle");
const winStats = document.getElementById("winStats");

// Race tuning: time to cross one cell = cell cost x these numbers.
// Lower PLAYER value = you are faster. Higher RIVAL value = the rival is slower.
const PLAYER_MS_PER_COST = 100;
const RIVAL_MS_PER_COST = 220;
const RIVALS = { astar, bfs, dfs };

const delay = (ms) => new Promise((selesai) => setTimeout(selesai, ms));

const speedSlider = document.getElementById("speedSlider");
const rivalSelect = document.getElementById("rivalSelect");

// slider right = faster: value 100 -> 5 ms, value 1 -> 104 ms per step
function stepDelay() {
  return 105 - Number(speedSlider.value);
}

// thin wrapper so the rest of this file stays the same
function draw() {
  view.render(grid, pilihan, game);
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

// ---------- screens (menu / play / watch / studio / avatar) ----------
function showScreen(name) {
  runId++;                 // cancel any running animation
  endGame();               // leaving a screen ends any game
  info.textContent = "";
  document.querySelectorAll("[data-screen]").forEach((el) => {
    el.hidden = !el.dataset.screen.split(" ").includes(name);
  });
  window.scrollTo(0, 0);
  if (name === "idol" && idolEditor) idolEditor.refresh();
  draw();
}

document.getElementById("goPlay").addEventListener("click", () => showScreen("play"));
document.getElementById("goWatch").addEventListener("click", () => showScreen("watch"));
document.getElementById("goStudio").addEventListener("click", () => showScreen("studio"));
document.getElementById("goAvatar").addEventListener("click", () => showScreen("avatar"));
document.getElementById("goIdol").addEventListener("click", () => showScreen("idol"));
document.getElementById("btnMenu").addEventListener("click", () => showScreen("menu"));

// ---------- visualizer ----------
async function jalankan(cari) {
  const id = ++runId;      // animasi lama otomatis dibatalkan
  endGame();               // leaving game mode
  draw();                  // bersihkan warna dari pencarian sebelumnya
  info.textContent = "";

  const { visitedOrder, path } = cari(grid, start, goal);

  // Stage 1: blue ripple
  for (const [r, c] of visitedOrder) {
    if (id !== runId) return; // cancelled (click / reset)
    if (!adalahStartAtauGoal(r, c)) view.markCell(grid, r, c, "#90caf9");
    await delay(stepDelay());
  }

  if (path.length === 0) {
    info.textContent = t("info.noPath");
    return;
  }

  // Stage 2: yellow path
  for (const [r, c] of path) {
    if (id !== runId) return;
    if (!adalahStartAtauGoal(r, c)) view.markCell(grid, r, c, "#ffeb3b");
    await delay(stepDelay() * 2);   // path animation is a bit slower for effect
  }
  info.textContent = t("info.arrived", {
    name: pilihan.name,
    visited: visitedOrder.length,
    steps: path.length - 1,
    cost: hitungBiaya(path),
  });
}

// ---------- game mode ----------
function endGame() {
  if (game && game.rivalTimer) clearTimeout(game.rivalTimer);
  game = null;
  focusId++;                       // cancel any camera shot in progress
  view2d.setFocus(0);
  view3d.setFocus(0);
  winOverlay.hidden = true;
}

// ---------- camera shots (zoom to the idol and back) ----------
function easeInOut(k) {
  return k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
}

// Move the focus from `from` to `to` (0 = whole board, 1 = close to the idol).
function animateFocus(from, to, ms, mode) {
  const shot = focusId;
  return new Promise((done) => {
    const startedAt = performance.now();
    function frame(now) {
      if (shot !== focusId) return done(false);          // cancelled
      const k = Math.min(1, (now - startedAt) / ms);
      view.setFocus(from + (to - from) * easeInOut(k), mode);
      if (!is3D) draw();                                 // 2D must be redrawn every frame
      if (k < 1) requestAnimationFrame(frame);
      else done(true);
    }
    requestAnimationFrame(frame);
  });
}

// Keep redrawing the 2D board while the winner hops (3D animates by itself).
function partyLoop(current, shot) {
  if (game !== current || shot !== focusId) return;
  if (!is3D) draw();
  requestAnimationFrame(() => partyLoop(current, shot));
}

// Fill the "Congratz" card from the finished game.
function fillWinCard(current) {
  const won = current.winner === "player";
  winTitle.textContent = t(won ? "win.title" : "win.lose");
  winStats.textContent = won
    ? t("win.stats", { cost: current.cost, best: current.bestCost, eff: efficiency(current) })
    : t("win.statsLose", { rival: current.rival.totalCost, best: current.bestCost });
}

function onGameFinished() {
  const current = game;
  if (!current || !current.finished) return;

  fillWinCard(current);
  winOverlay.hidden = false;

  if (current.winner === "player") {
    animateFocus(0, 1, 1000, "party");       // fly to the idol; the winner keeps hopping
    partyLoop(current, focusId);
  }
}

function showGameStatus() {
  if (!game) return;

  if (game.finished) {
    if (game.rival && game.winner === "rival") {
      info.textContent = t("info.rivalWon", { rival: game.rival.totalCost, best: game.bestCost });
    } else {
      const key = game.rival ? "info.beatRival" : "info.reachedSolo";
      info.textContent = t(key, {
        name: pilihan.name,
        cost: game.cost,
        best: game.bestCost,
        hints: game.hints,
        eff: efficiency(game),
      });
    }
  } else {
    info.textContent = t("info.progress", {
      label: t(game.rival ? "info.race" : "info.solo"),
      steps: game.steps,
      cost: game.cost,
      hints: game.hints,
    });
  }
}

// The rival walks by itself: each cell takes (cell cost x RIVAL_MS_PER_COST) ms.
function scheduleRival(current) {
  const next = rivalNextCell(current);
  if (!next || current.finished) return;

  const wait = biaya(grid[next[0]][next[1]]) * RIVAL_MS_PER_COST;
  current.rivalTimer = setTimeout(() => {
    if (game !== current || current.finished) return;   // game was reset or already over
    stepRival(current, goal);
    draw();
    showGameStatus();
    if (current.finished) onGameFinished();
    scheduleRival(current);
  }, wait);
}

// 3 - 2 - 1 - GO! Returns false if the game was cancelled during the countdown.
async function runCountdown(current) {
  info.textContent = t("info.getReady");
  for (const label of ["3", "2", "1", "GO!"]) {
    if (game !== current) return false;
    draw();
    view.drawBanner(label);
    await delay(label === "GO!" ? 500 : 800);
  }
  return game === current;
}

document.getElementById("btnPlay").addEventListener("click", async () => {
  runId++;                                  // stop any running animation
  endGame();

  const rivalAlgorithm = RIVALS[rivalSelect.value] || null;
  const current = createGame(grid, start, goal, rivalAlgorithm);

  if (current.bestCost === null) {          // goal is walled in
    draw();
    info.textContent = t("info.impossible");
    return;
  }

  game = current;
  document.activeElement.blur();            // so arrow keys don't hit a button or slider

  // meet the idol up close first, then pull the camera back
  info.textContent = t("info.meet", { name: pilihan.name });
  await animateFocus(0, 1, 800, "face");    // fly in
  if (game !== current) return;
  await delay(1100);                        // look at the face for a moment
  if (game !== current) return;
  await animateFocus(1, 0, 800, "face");    // pull back
  if (game !== current) return;

  if (current.rival) {                      // countdown only in race mode
    const ready = await runCountdown(current);
    if (!ready) return;                     // cancelled: left the screen or restarted
  }

  current.started = true;
  draw();
  showGameStatus();
  scheduleRival(current);
});

document.getElementById("btnHint").addEventListener("click", () => {
  if (!game || game.finished || !game.started) {
    info.textContent = t("info.hintOnly");
    return;
  }
  showHint(game, grid, goal);
  document.activeElement.blur();
  draw();
  showGameStatus();
});

document.getElementById("btnAgain").addEventListener("click", () => {
  document.getElementById("btnPlay").click();      // same level, same rival
});

const KEY_MOVES = {
  arrowup: [-1, 0], w: [-1, 0],
  arrowdown: [1, 0], s: [1, 0],
  arrowleft: [0, -1], a: [0, -1],
  arrowright: [0, 1], d: [0, 1],
};

document.addEventListener("keydown", (e) => {
  if (!game || !game.started) return;
  if (e.target.matches("input[type=text]")) return;   // don't steal typing
  const move = KEY_MOVES[e.key.toLowerCase()];
  if (!move) return;

  e.preventDefault();                                  // arrow keys must not scroll the page
  if (game.rival && performance.now() < game.lockedUntil) return;   // still crossing a cell

  if (tryMove(game, grid, goal, move[0], move[1])) {
    if (game.rival) {
      const [r, c] = game.pos;
      game.lockedUntil = performance.now() + biaya(grid[r][c]) * PLAYER_MS_PER_COST;
    }
    if (game.finished && game.rivalTimer) clearTimeout(game.rivalTimer);
    draw();
    showGameStatus();
    if (game.finished) onGameFinished();
  }
});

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
  if (game) return;                               // no painting while playing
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

// ---------- board setup: size, random obstacles, reset ----------
const gridSizeSelect = document.getElementById("gridSize");
const difficultySelect = document.getElementById("difficulty");

for (const size of GRID_SIZES) {
  const option = document.createElement("option");
  option.value = size;
  option.textContent = `${size} × ${size}`;
  if (size === 20) option.selected = true;
  gridSizeSelect.appendChild(option);
}

gridSizeSelect.addEventListener("change", () => {
  runId++;
  endGame();
  setGridSize(Number(gridSizeSelect.value));
  grid = createGrid();
  info.textContent = "";
  draw();
});

document.getElementById("btnRandom").addEventListener("click", () => {
  runId++;
  endGame();
  grid = generateLevel(difficultySelect.value);
  info.textContent = "";
  draw();
});

document.getElementById("btnReset").addEventListener("click", () => {
  runId++;
  endGame();
  grid = createGrid();
  info.textContent = "";
  draw();
});

// ---------- algorithm buttons ----------
document.getElementById("btnBfs").addEventListener("click", () => jalankan(bfs));
document.getElementById("btnDfs").addEventListener("click", () => jalankan(dfs));
document.getElementById("btnAstar").addEventListener("click", () => jalankan(astar));

// ---------- drawing tools ----------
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

// ---------- artist menu ----------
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
      if (idolEditor) idolEditor.refresh();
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
    studioInfo.textContent = t("studio.minOne");
    return;
  }
  hapusArtis(pilihan);
  pilihan = artists[0];
  simpanArtis();
  runId++;
  studioInfo.textContent = "";
  draw();
  renderMenu();
});

// ---------- decoration studio ----------
const btnBulat = document.getElementById("bentukBulat");
const btnKotak = document.getElementById("bentukKotak");

document.getElementById("btnEditStudio").addEventListener("click", () => {
  if (!pilihan.img) {
    studioInfo.textContent = t("studio.noPhoto");
    return;
  }
  studioInfo.textContent = "";
  studioArtis = pilihan;
  muatStudio(pilihan.img, pilihan.stikers);
});

document.getElementById("btnPakaiGoal").addEventListener("click", async () => {
  if (!studioArtis) {
    studioInfo.textContent = t("studio.clickEdit");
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
  studioInfo.textContent = t("studio.saved", { name: studioArtis.name });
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

// ---------- 2D / 3D toggle ----------
const btn3d = document.getElementById("btn3d");

function updateViewButton() {
  btn3d.textContent = t(is3D ? "board.view2d" : "board.view3d");
}

function setMode3D(on) {
  runId++;                                   // cancel a running search animation
  focusId++;                                 // cancel a camera shot
  view2d.setFocus(0);
  view3d.setFocus(0);
  is3D = on;
  view = on ? view3d : view2d;
  canvas.hidden = on;
  document.getElementById("board3d").hidden = !on;
  view3d.setActive(on);
  updateViewButton();
  draw();

  if (game && game.finished && game.winner === "player") {   // switched views during the party
    animateFocus(0, 1, 600, "party");
    partyLoop(game, focusId);
  }
}

btn3d.addEventListener("click", () => setMode3D(!is3D));

// ---------- idol look editor (needs `pilihan`, so it is created here) ----------
idolEditor = initIdolEditor({ getArtist: () => pilihan, onChange: draw });

// ---------- language switch ----------
document.querySelectorAll("#langSwitch button").forEach((button) => {
  button.addEventListener("click", () => setLang(button.dataset.lang));
});

onLangChange(() => {
  updateViewButton();
  if (game) {
    showGameStatus();
    if (game.finished && !winOverlay.hidden) fillWinCard(game);
  } else {
    info.textContent = "";
  }
  studioInfo.textContent = "";
});

// ---------- start ----------
async function mulai() {
  applyTexts();
  updateViewButton();
  renderMenu();
  showScreen("menu");      // start on the main menu
  await muatArtis();       // then load the saved artists
  pilihan = artists[0];
  renderMenu();
  idolEditor.refresh();
  draw();
}
mulai();
