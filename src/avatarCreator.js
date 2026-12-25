import { avatar, saveAvatar, OPTIONS } from "./avatar.js";
import { createAvatarPreview } from "./avatar3d.js";
import { t, onLangChange } from "./i18n.js";

// Builds the avatar screen. `onChange` is called after every choice.
export function initAvatarCreator(onChange) {
  const preview = createAvatarPreview(document.getElementById("avatarPreview"));
  const box = document.getElementById("avatarOptions");
  const groups = [];

  function refreshHighlights() {
    for (const { key, buttons } of groups) {
      for (const { button, value, isColor } of buttons) {
        button.classList.toggle(isColor ? "selected" : "aktif", avatar[key] === value);
      }
    }
  }

  function changed() {
    saveAvatar();
    preview.update(avatar);
    refreshHighlights();
    onChange();
  }

  // items: ["#hex", ...] for color swatches, or [["value", "labelKey"], ...] for text buttons
  function addGroup(titleKey, key, items) {
    const wrap = document.createElement("div");
    wrap.className = "opt-group";
    const heading = document.createElement("h3");
    heading.textContent = t(titleKey);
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
      } else {
        button.textContent = t(labelKey);
      }
      button.addEventListener("click", () => {
        avatar[key] = value;
        changed();
      });
      row.appendChild(button);
      buttons.push({ button, value, isColor, labelKey });
    }
    box.appendChild(wrap);
    groups.push({ key, buttons, heading, titleKey });
  }

  addGroup("avatar.skin", "skin", OPTIONS.skin);
  addGroup("avatar.hairStyle", "hairStyle", OPTIONS.hairStyle);
  addGroup("avatar.hair", "hair", OPTIONS.hair);
  addGroup("avatar.outfit", "outfit", OPTIONS.outfit);
  addGroup("avatar.accessory", "accessory", OPTIONS.accessory);

  // when the language changes, re-translate the headings and the text buttons
  onLangChange(() => {
    for (const { heading, titleKey, buttons } of groups) {
      heading.textContent = t(titleKey);
      for (const { button, labelKey } of buttons) {
        if (labelKey) button.textContent = t(labelKey);
      }
    }
  });

  preview.update(avatar);
  refreshHighlights();
}
