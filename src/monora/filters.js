// Filter buttons for the home page guide and FAQ: "All" and one button per
// option, with aria-pressed on the chosen one.

import { translate } from "./i18n";

export function buildFilters(container, options, onSelect) {
  const buttons = [];
  const select = (key) => {
    buttons.forEach((button) =>
      button.setAttribute("aria-pressed", String(button.mnKey === key))
    );
    onSelect(key);
  };
  [{ key: "", name: translate("all_categories") || "All" }]
    .concat(options)
    .forEach((option) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "mn-pill";
      button.textContent = option.name;
      button.mnKey = option.key;
      button.setAttribute("aria-pressed", String(option.key === ""));
      button.addEventListener("click", () => select(option.key));
      container.appendChild(button);
      buttons.push(button);
    });
  container.hidden = false;
}
