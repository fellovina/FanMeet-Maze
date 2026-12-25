import { ROWS, COLS, CELL, start, goal } from "./grid.js";
import { avatar, drawAvatar2D } from "./avatar.js";

const COLOR = {
  background: "#fdf2f8",
  empty: "#fff",
  wall: "#333",
  crowd: "#ffe0b2",
  start: "#4caf50",
  goalBackground: "#fce4ec",
  trail: "#f8bbd0",
  rivalTrail: "#bbdefb",
  hint: "#fbc02d",
  gridLine: "#ccc",
};

// Everything that draws the grid on the 2D canvas lives here.
// It only READS data (grid, artist, game); it never changes it.
export function createView2D(canvas) {
  const ctx = canvas.getContext("2d");

  // camera shot: 0 = whole board, 1 = zoomed in on the idol's cell
  let focusT = 0;
  let focusMode = "face";
  function setFocus(t, mode = "face") {
    focusT = t;
    focusMode = mode;
  }

  function drawCell(grid, r, c, color) {
    ctx.fillStyle = color;
    ctx.fillRect(c * CELL, r * CELL, CELL, CELL);
    ctx.strokeStyle = COLOR.gridLine;
    ctx.strokeRect(c * CELL, r * CELL, CELL, CELL);

    if (grid[r][c] === 2) {            // crowd marker stays visible
      ctx.font = `${Math.round(CELL * 0.6)}px serif`;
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
      ctx.font = `${Math.round(CELL * 0.75)}px serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(artist.emoji, x + CELL / 2, y + CELL / 2 + 1);
    }
  }

  // A character emoji on a cell. On the goal cell it shrinks into a corner
  // so the idol stays visible (corner = 0.75 bottom-right, 0.25 top-left).
  function drawToken(emoji, [r, c], corner) {
    const atGoal = r === goal[0] && c === goal[1];
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    if (atGoal) {
      ctx.font = `${Math.round(CELL / 2)}px serif`;
      ctx.fillText(emoji, c * CELL + CELL * corner, r * CELL + CELL * corner);
    } else {
      ctx.font = `${Math.round(CELL * 0.8)}px serif`;
      ctx.fillText(emoji, c * CELL + CELL / 2, r * CELL + CELL / 2 + 1);
    }
  }

  // The player's avatar on a cell (shrinks into a corner on the goal cell).
  // `lift` raises it, used for the victory hops.
  function drawPlayer([r, c], lift = 0) {
    const atGoal = r === goal[0] && c === goal[1];
    const cx = atGoal ? c * CELL + CELL * 0.75 : c * CELL + CELL / 2;
    const cy = (atGoal ? r * CELL + CELL * 0.75 : r * CELL + CELL / 2) - lift;
    drawAvatar2D(ctx, avatar, cx, cy, atGoal ? CELL / 2 : CELL * 0.85);
  }

  function drawHintDot(r, c) {
    ctx.fillStyle = COLOR.hint;
    ctx.beginPath();
    ctx.arc(c * CELL + CELL / 2, r * CELL + CELL / 2, CELL / 6, 0, Math.PI * 2);
    ctx.fill();
  }

  function isStartOrGoal(r, c) {
    return (r === start[0] && c === start[1]) || (r === goal[0] && c === goal[1]);
  }

  function drawTrail(grid, trail, color) {
    for (const [r, c] of trail) {
      if (!isStartOrGoal(r, c)) drawCell(grid, r, c, color);
    }
  }

  // Draw the whole board from scratch. `game` is optional (null = visualizer mode).
  function render(grid, artist, game = null) {
    // background + camera (zoom towards the idol's cell)
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = COLOR.background;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    let scale = 1;
    if (focusT > 0) {
      const party = focusMode === "party";
      scale = 1 + focusT * ((party ? 3 : 5) - 1);
      const fx = goal[1] * CELL + CELL / 2;
      const fy = goal[0] * CELL + CELL / 2;
      const tx = focusT * (canvas.width / 2 - fx * scale);
      const ty = focusT * (canvas.height * (party ? 0.4 : 0.5) - fy * scale);
      ctx.setTransform(scale, 0, 0, scale, tx, ty);
    }
    ctx.lineWidth = 1 / scale;           // keep grid lines thin when zoomed

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const color =
          grid[r][c] === 1 ? COLOR.wall : grid[r][c] === 2 ? COLOR.crowd : COLOR.empty;
        drawCell(grid, r, c, color);
      }
    }
    drawCell(grid, start[0], start[1], COLOR.start);
    drawGoal(grid, artist);

    if (game) {
      if (game.rival) drawTrail(grid, game.rival.trail, COLOR.rivalTrail);
      drawTrail(grid, game.trail, COLOR.trail);
      if (game.hintPath) {
        for (const [r, c] of game.hintPath) drawHintDot(r, c);
      }
      if (game.rival) drawToken("🤖", game.rival.pos, 0.25);

      const won = game.finished && game.winner === "player";
      const lift = won ? Math.abs(Math.sin(performance.now() / 150)) * CELL * 0.45 : 0;
      drawPlayer(game.pos, lift);                       // the winner hops!
      if (won) drawToken("🎉", game.pos, 0.25);
    } else {
      drawPlayer(start);                                // your avatar waits at the start
    }

    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }

  // Big text over the whole board (used for the 3-2-1-GO! countdown).
  function drawBanner(text) {
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.font = "bold 120px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineWidth = 10;
    ctx.strokeStyle = "#be185d";
    ctx.strokeText(text, canvas.width / 2, canvas.height / 2);
    ctx.fillStyle = "#fff";
    ctx.fillText(text, canvas.width / 2, canvas.height / 2);
    ctx.restore();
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
  return { render, markCell: drawCell, getCellFromEvent, drawBanner, setFocus };
}