# 🎀 Fanmeet Maze

A pathfinding game and visualizer with a fan-meeting theme. Pick your favorite artist (upload your own photo), walk through a crowded venue maze to reach them, or watch **BFS**, **DFS** and **A\*** find the way. Available in **English and Indonesian**.

**Live demo:** _add your GitHub Pages link here_

| Menu | 3D board | Idol Look |
| --- | --- | --- |
| ![Menu](docs/menu.png) | ![3D board](docs/board3d.png) | ![Idol Look](docs/idol-look.png) |

## Features

- **Play mode** – move with arrow keys / WASD, race a rival that runs BFS, DFS or A\*, use hints (−10% efficiency each).
- **Algorithm viewer** – watch BFS, DFS and A\* explore the board step by step, with adjustable speed.
- **Weighted cells** – crowds cost 5x, so the shortest path is not always the cheapest.
- **Level tools** – grid sizes 10–30, random solvable levels (easy / medium / hard), paint walls and crowds by dragging.
- **2D and 3D views** – the 3D view (Three.js) shows the idol as a little character with their photo as the face and a big poster behind.
- **Cinematic camera** – meet the idol up close before the race; zoom in and celebrate when you win.
- **Decoration studio** – add stickers to an artist's photo, choose round or square, export as PNG.
- **Idol Look editor** – style each idol (hairstyle, colors, outfit, accessory), resize the photo face, toggle the poster; saved per idol.
- **Avatar creator** – skin, hairstyle, hair color, outfit and accessory, saved in your browser.
- **Bilingual UI** – switch between Indonesian and English any time (top right).

## Run it locally

No build step needed. It uses plain JavaScript modules, so it must be served over HTTP:

1. Open the folder in VS Code and start **Live Server** (or run `python3 -m http.server`).
2. Open `http://localhost:5500` (or `:8000`).

The 3D view loads Three.js from a CDN, so an internet connection is required.

## How it works

| File | Job |
| --- | --- |
| `src/grid.js`, `src/levels.js` | board data and random level generation |
| `src/algorithms.js` | BFS, DFS and A\* (no drawing code) |
| `src/game.js` | game rules: moves, cost, hints, rival, efficiency |
| `src/view2d.js`, `src/view3d.js` | two interchangeable renderers that only *read* the data |
| `src/avatar*.js` | player avatar data, 2D drawing, 3D model, creator screen |
| `src/idolLook.js`, `src/idolEditor.js` | the idol's look and its editor screen |
| `src/studio.js`, `src/artists.js`, `src/storage.js` | photo decorations and IndexedDB persistence |
| `src/i18n.js` | Indonesian / English texts |
| `src/main.js` | glues everything together |

**Efficiency** = best possible cost (from A\*) ÷ your cost, minus 10 points per hint.

## Deploy (GitHub Pages)

Repository **Settings → Pages → Deploy from a branch → `main` / root**. The site appears at `https://<username>.github.io/FanMeet-Maze/`.

## Privacy

Artist photos never leave your browser: they are stored locally in IndexedDB. The repository contains no photos of real people.

## Tech

Vanilla JavaScript (ES modules), HTML canvas, Three.js, IndexedDB, localStorage.
