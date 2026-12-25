import { ROWS, COLS, CELL, start, goal } from "./grid.js";

const COLOR = {
  empty: "#fff",
  wall: "#333",
  crowd: "#ffe0b2",
  start: "#4caf50",
  goalBackground: "#fce4ec",
  gridLine: "#ccc",
};

// Everything that draws the grid on the 2D canvas lives here.
// It only READS data (grid, artist); it never changes it.
export function createView2D(canvas) {
  const ctx = canvas.getContext("2d");

  function drawCell(grid, r, c, color) {
    ctx.fillStyle = color;
    ctx.fillRect(c * CELL, r * CELL, CELL, CELL);
    ctx.strokeStyle = COLOR.gridLine;
    ctx.strokeRect(c * CELL, r * CELL, CELL, CELL);

    if (grid[r][c] === 2) {            // crowd marker stays visible
      ctx.font = `${CELL - 12}px serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("👥", c * CELL + CELL / 2, r * CELL + CELL / 2 + 1);
    }
  }

  function drawGoal(grid, artist) {
    const [r, c] = goal;
    const x = c * CELL;
    const y = r * CELL;
    drawCell(grid, r, c, COLOR.goalBackground);

    if (artist.hasil) {
      ctx.drawImage(artist.hasil, x, y, CELL, CELL);   // decorated result, as-is
    } else if (artist.img) {
      const img = artist.img;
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
      ctx.fillText(artist.emoji, x + CELL / 2, y + CELL / 2 + 1);
    }
  }

  // Draw the whole board from scratch.
  function render(grid, artist) {
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const color =
          grid[r][c] === 1 ? COLOR.wall : grid[r][c] === 2 ? COLOR.crowd : COLOR.empty;
        drawCell(grid, r, c, color);
      }
    }
    drawCell(grid, start[0], start[1], COLOR.start);
    drawGoal(grid, artist);
  }

  // Turn a mouse/touch event into { row, col }, or null if outside the grid.
  function getCellFromEvent(e) {
    const rect = canvas.getBoundingClientRect();
    const col = Math.floor((e.clientX - rect.left) / CELL);
    const row = Math.floor((e.clientY - rect.top) / CELL);
    if (row < 0 || row >= ROWS || col < 0 || col >= COLS) return null;
    return { row, col };
  }

  // markCell = paint one cell a color (used by the search animation)
  return { render, markCell: drawCell, getCellFromEvent };
}