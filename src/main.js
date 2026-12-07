import { bfs } from "./algorithms.js";

const grid = [
  [0, 0, 0, 1, 0],
  [0, 1, 0, 1, 0],
  [0, 1, 0, 0, 0],
  [0, 0, 0, 1, 0],
];

const hasil = bfs(grid, [0, 0], [0, 4]);
console.log("Sel dikunjungi:", hasil.visitedOrder.length);
console.log("Jalur:", hasil.path);