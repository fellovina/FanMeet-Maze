import { biaya } from "./grid.js";

const key = (r, c) => r + "," + c;

export function bfs(grid, start, goal) {
  const rows = grid.length;
  const cols = grid[0].length;

  const queue = [start];                  // antrean sel yang menunggu
  const visited = new Set([key(start[0], start[1])]);
  const parent = {};                      // "dari mana aku datang"
  const visitedOrder = [];                // urutan kunjungan (untuk animasi nanti)

  const arah = [[-1, 0], [1, 0], [0, -1], [0, 1]]; // atas, bawah, kiri, kanan

  while (queue.length > 0) {
    const [r, c] = queue.shift();         // ambil dari DEPAN antrean
    visitedOrder.push([r, c]);

    if (r === goal[0] && c === goal[1]) {
      return { visitedOrder, path: buildPath(parent, goal) };
    }

    for (const [dr, dc] of arah) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue; // di luar grid
      if (grid[nr][nc] === 1) continue;                           // tembok
      if (visited.has(key(nr, nc))) continue;                     // sudah pernah

      visited.add(key(nr, nc));
      parent[key(nr, nc)] = [r, c];
      queue.push([nr, nc]);               // masuk ke BELAKANG antrean
    }
  }
  return { visitedOrder, path: [] };      // tidak ada jalur
}

function buildPath(parent, goal) {
  const path = [];
  let cur = goal;
  while (cur) {
    path.push(cur);
    cur = parent[key(cur[0], cur[1])];    // mundur lewat catatan "parent"
  }
  return path.reverse();                  // balik jadi dari S ke G
}

export function dfs(grid, start, goal) {
  const rows = grid.length;
  const cols = grid[0].length;

  const stack = [start];                 // tumpukan
  const visited = new Set();
  const parent = {};
  const visitedOrder = [];

  const arah = [[-1, 0], [1, 0], [0, -1], [0, 1]];

  while (stack.length > 0) {
    const [r, c] = stack.pop();          // ambil dari ATAS tumpukan
    if (visited.has(key(r, c))) continue;
    visited.add(key(r, c));              // DFS menandai saat DIAMBIL
    visitedOrder.push([r, c]);

    if (r === goal[0] && c === goal[1]) {
      return { visitedOrder, path: buildPath(parent, goal) };
    }

    for (const [dr, dc] of arah) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
      if (grid[nr][nc] === 1) continue;
      if (visited.has(key(nr, nc))) continue;

      parent[key(nr, nc)] = [r, c];
      stack.push([nr, nc]);
    }
  }
  return { visitedOrder, path: [] };
}

export function astar(grid, start, goal) {
  const rows = grid.length;
  const cols = grid[0].length;

  // h = perkiraan sisa langkah (jarak Manhattan)
  const h = (r, c) => Math.abs(r - goal[0]) + Math.abs(c - goal[1]);

  const g = {};                       // langkah terbaik yang diketahui ke tiap sel
  g[key(start[0], start[1])] = 0;
  const open = [{ r: start[0], c: start[1], f: h(start[0], start[1]) }];
  const closed = new Set();
  const parent = {};
  const visitedOrder = [];

  const arah = [[-1, 0], [1, 0], [0, -1], [0, 1]];

  while (open.length > 0) {
    // ambil sel dengan f TERKECIL (paling menjanjikan)
    let terbaik = 0;
    for (let i = 1; i < open.length; i++) {
      if (open[i].f < open[terbaik].f) terbaik = i;
    }
    const { r, c } = open.splice(terbaik, 1)[0];

    if (closed.has(key(r, c))) continue;
    closed.add(key(r, c));
    visitedOrder.push([r, c]);

    if (r === goal[0] && c === goal[1]) {
      return { visitedOrder, path: buildPath(parent, goal) };
    }

    for (const [dr, dc] of arah) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
      if (grid[nr][nc] === 1) continue;
      if (closed.has(key(nr, nc))) continue;

      const gBaru = g[key(r, c)] + biaya(grid[nr][nc]);
      if (g[key(nr, nc)] === undefined || gBaru < g[key(nr, nc)]) {
        g[key(nr, nc)] = gBaru;
        parent[key(nr, nc)] = [r, c];
        open.push({ r: nr, c: nc, f: gBaru + h(nr, nc) });
      }
    }
  }
  return { visitedOrder, path: [] };
}