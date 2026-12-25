import { OPTIONS } from "./avatar.js";
import { averageSkin } from "./avatar3d.js";

export const DEFAULT_FACE = 1.6;       // size of the round photo on the idol's face

// Optional hard-coded looks (the Idol Look screen overrides these). Name in lowercase.
const IDOL_STYLES = {
  // "olivia rodrigo": { hair: "#e6c27a", hairStyle: "long", outfit: "#c084fc", accessory: "crown" },
};

// A small stable "random" number from the idol's name, so each idol keeps the same style.
function hash(text) {
  let h = 0;
  for (const ch of text) h = (h * 31 + ch.codePointAt(0)) >>> 0;
  return h;
}
const pick = (list, seed) => list[(seed >>> 0) % list.length];

// The look used to build the idol: automatic from the name,
// then hard-coded styles, then whatever was chosen on the Idol Look screen (artist.look).
export function idolLook(artist) {
  const h = hash(artist.name || "idol");
  const auto = {
    hair: pick(OPTIONS.hair, h),
    hairStyle: pick(["short", "long", "bun", "twin"], h >>> 3),
    outfit: pick(OPTIONS.outfit, h >>> 5),
    accessory: pick(["ribbon", "crown", "none"], h >>> 7),
  };
  const custom = { ...(IDOL_STYLES[(artist.name || "").toLowerCase()] || {}), ...(artist.look || {}) };
  const { face, poster, ...style } = custom;       // face / poster are not part of the body look
  return {
    skin: artist.img ? averageSkin(artist.img) : "#ffe0bd",
    ...auto,
    ...style,
    faceSpan: face || DEFAULT_FACE,
    prop: "lightstick",
  };
}
