// The player's look. One shared object: view2d / view3d READ it,
// avatarCreator.js CHANGES it.
export const OPTIONS = {
  skin: ["#ffe0bd", "#f5cba7", "#e0ac69", "#c68642", "#8d5524", "#5c3a21"],
  hair: ["#1f1a17", "#4a2c2a", "#a0522d", "#e6c27a", "#f472b6", "#60a5fa", "#c084fc", "#e5e7eb"],
  hairStyle: [
    ["short", "hair.short"],
    ["long", "hair.long"],
    ["bun", "hair.bun"],
    ["twin", "hair.twin"],
    ["bald", "hair.bald"],
  ],
  outfit: ["#f472b6", "#60a5fa", "#34d399", "#fbbf24", "#c084fc", "#f87171", "#1f2937", "#ffffff"],
  accessory: [
    ["none", "acc.none"],
    ["ribbon", "acc.ribbon"],
    ["crown", "acc.crown"],
    ["glasses", "acc.glasses"],
    ["cap", "acc.cap"],
  ],
};

const DEFAULT = {
  skin: "#ffe0bd",
  hair: "#4a2c2a",
  hairStyle: "short",
  outfit: "#f472b6",
  accessory: "ribbon",
};

export const avatar = { ...DEFAULT };

const STORAGE_KEY = "fanmeet-avatar";

export function loadAvatar() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw);
    for (const key of Object.keys(DEFAULT)) {
      if (typeof saved[key] === "string") avatar[key] = saved[key];
    }
  } catch (err) {
    console.warn("Could not load avatar:", err);   // the app still works with the default
  }
}

export function saveAvatar() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(avatar));
  } catch (err) {
    console.warn("Could not save avatar:", err);
  }
}

// Flat front-view avatar for the 2D board. (cx, cy) = center, size = full height.
export function drawAvatar2D(ctx, data, cx, cy, size) {
  const u = size / 10;                       // 1 "unit" = a tenth of the avatar height
  ctx.save();
  ctx.translate(cx, cy);

  const circle = (x, y, r, color) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x * u, y * u, r * u, 0, Math.PI * 2);
    ctx.fill();
  };

  // hair that sits BEHIND the head
  if (data.hairStyle === "long") {
    ctx.fillStyle = data.hair;
    ctx.beginPath();
    ctx.roundRect(-3.4 * u, -3 * u, 6.8 * u, 6 * u, 2 * u);
    ctx.fill();
  } else if (data.hairStyle === "twin") {
    circle(-3.6, -0.8, 1.3, data.hair);
    circle(3.6, -0.8, 1.3, data.hair);
  } else if (data.hairStyle === "bun") {
    circle(0, -5, 1.2, data.hair);
  }

  // body and head
  ctx.fillStyle = data.outfit;
  ctx.beginPath();
  ctx.ellipse(0, 2.7 * u, 2.4 * u, 2.3 * u, 0, 0, Math.PI * 2);
  ctx.fill();
  circle(0, -1.8, 3.2, data.skin);

  // hair on top of the head
  if (data.hairStyle !== "bald") {
    ctx.fillStyle = data.hair;
    ctx.beginPath();
    ctx.arc(0, -1.8 * u, 3.3 * u, Math.PI * 0.93, Math.PI * 2.07);
    ctx.closePath();
    ctx.fill();
  }

  // face
  circle(-1.2, -0.6, 0.35, "#2b1b2b");
  circle(1.2, -0.6, 0.35, "#2b1b2b");
  ctx.globalAlpha = 0.5;
  circle(-2, 0.3, 0.55, "#ff8fab");
  circle(2, 0.3, 0.55, "#ff8fab");
  ctx.globalAlpha = 1;

  // accessory
  if (data.accessory === "ribbon") {
    ctx.fillStyle = "#ff4d8d";
    ctx.beginPath();
    ctx.moveTo(2.2 * u, -4.6 * u);
    ctx.lineTo(3.9 * u, -5.5 * u);
    ctx.lineTo(3.9 * u, -3.7 * u);
    ctx.moveTo(2.2 * u, -4.6 * u);
    ctx.lineTo(0.5 * u, -5.5 * u);
    ctx.lineTo(0.5 * u, -3.7 * u);
    ctx.fill();
    circle(2.2, -4.6, 0.55, "#ff4d8d");
  } else if (data.accessory === "crown") {
    ctx.fillStyle = "#fbbf24";
    ctx.beginPath();
    ctx.moveTo(-2.2 * u, -4.6 * u);
    ctx.lineTo(-2.2 * u, -6.4 * u);
    ctx.lineTo(-1.1 * u, -5.3 * u);
    ctx.lineTo(0, -6.6 * u);
    ctx.lineTo(1.1 * u, -5.3 * u);
    ctx.lineTo(2.2 * u, -6.4 * u);
    ctx.lineTo(2.2 * u, -4.6 * u);
    ctx.closePath();
    ctx.fill();
  } else if (data.accessory === "glasses") {
    ctx.strokeStyle = "#1f2937";
    ctx.lineWidth = Math.max(1, u * 0.3);
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(side * 1.2 * u, -0.6 * u, 0.9 * u, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(-0.3 * u, -0.6 * u);
    ctx.lineTo(0.3 * u, -0.6 * u);
    ctx.stroke();
  } else if (data.accessory === "cap") {
    ctx.fillStyle = data.outfit;
    ctx.beginPath();
    ctx.arc(0, -1.8 * u, 3.45 * u, Math.PI, Math.PI * 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(-3.6 * u, -2.2 * u, 7.2 * u, 0.7 * u);
  }

  ctx.restore();
}