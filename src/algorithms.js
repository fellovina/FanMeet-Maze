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