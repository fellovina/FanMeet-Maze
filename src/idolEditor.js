import { OPTIONS } from "./avatar.js";
import { createAvatarPreview } from "./avatar3d.js";
import { idolLook, DEFAULT_FACE } from "./idolLook.js";
import { simpanArtis } from "./artists.js";
import { t, onLangChange } from "./i18n.js";

// The "Idol Look" screen: edit how the selected idol looks in the 3D board.
// getArtist() returns the currently selected artist; onChange() redraws the board.
export function initIdolEditor({ getArtist, onChange }) {
  const preview = createAvatarPreview(document.getElementById("idolPreview"));
  const box = document.getElementById("idolOptions");
  const groups = [];

  function addGroup(titleKey, key, items) {
    const wrap = document.createElement("div");
    wrap.className = "opt-group";
    const heading = document.createElement("h3");
    wrap.appendChild(heading);
    const row = document.createElement("div");
    row.className = "opt-row";
    wrap.appendChild(row);

    const buttons = [];
    for (const item of items) {
      const isColor = typeof item === "string";
      const value = isColor ? item : item[0];
      const labelKey = isColor ? null : item[1];
      const button = document.createElement("button");
      if (isColor) {
        button.className = "swatch";
        button.style.background = value;
      }
      button.addEventListener("click", () => set(key, value));
      row.appendChild(button);
      buttons.push({ button, value, isColor, labelKey });
    }
    box.appendChild(wrap);
    groups.push({ key, buttons, heading, titleKey });
  }

  addGroup("avatar.hairStyle", "hairStyle", OPTIONS.hairStyle);
  addGroup("avatar.hair", "hair", OPTIONS.hair);
  addGroup("avatar.outfit", "outfit", OPTIONS.outfit);
  addGroup("avatar.accessory", "accessory", OPTIONS.accessory);

  // face size slider + poster checkbox + reset
  const extra = document.createElement("div");
  extra.className = "opt-group";
  extra.innerHTML = `
    <label class="inline"><span data-role="faceLabel"></span>
      <input type="range" min="1.2" max="2.3" step="0.05"></label>
    <div><label class="inline"><input type="checkbox"> <span data-role="posterLabel"></span></label></div>
    <button data-role="resetBtn"></button>`;
  box.appendChild(extra);
  const faceLabel = extra.querySelector("[data-role=faceLabel]");
  const posterLabel = extra.querySelector("[data-role=posterLabel]");
  const resetBtn = extra.querySelector("[data-role=resetBtn]");
  const faceSlider = extra.querySelector("input[type=range]");
  const posterBox = extra.querySelector("input[type=checkbox]");

  function set(key, value) {
    const artist = getArtist();
    artist.look = { ...(artist.look || {}), [key]: value };
    simpanArtis();
    refresh();
    onChange();
  }

  faceSlider.addEventListener("input", () => set("face", Number(faceSlider.value)));
  posterBox.addEventListener("change", () => set("poster", posterBox.checked));
  resetBtn.addEventListener("click", () => {
    getArtist().look = null;
    simpanArtis();
    refresh();
    onChange();
  });

  function relabel() {
    for (const { heading, titleKey, buttons } of groups) {
      heading.textContent = t(titleKey);
      for (const { button, labelKey } of buttons) {
        if (labelKey) button.textContent = t(labelKey);
      }
    }
    faceLabel.textContent = t("idol.face");
    posterLabel.textContent = t("idol.poster");
    resetBtn.textContent = t("idol.reset");
  }

  // show the selected idol's current look in the preview and highlight the choices
  function refresh() {
    const artist = getArtist();
    const look = idolLook(artist);
    preview.update(look, artist.hasil || artist.img || null);
    for (const { key, buttons } of groups) {
      for (const { button, value, isColor } of buttons) {
        button.classList.toggle(isColor ? "selected" : "aktif", look[key] === value);
      }
    }
    faceSlider.value = (artist.look && artist.look.face) || DEFAULT_FACE;
    posterBox.checked = !(artist.look && artist.look.poster === false);
  }

  onLangChange(relabel);
  relabel();
  refresh();
  return { refresh };
}
