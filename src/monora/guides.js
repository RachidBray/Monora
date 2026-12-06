// Popular articles guide: category filter buttons, built from each row's
// category label. They only appear when the rows come from two or more
// categories; without the script, the full list shows.

import { translate } from "./i18n";

function categoryOf(row) {
  const step = row.querySelector(
    '[data-mn-guide-category] [data-mn-step*="/categories/"]'
  );
  return step
    ? { key: step.getAttribute("data-mn-step"), name: step.textContent.trim() }
    : null;
}

export function initGuides() {
  const box = document.querySelector("[data-mn-guides]");
  if (!box) return;
  const filters = box.querySelector("[data-mn-guides-filters]");
  const count = box.querySelector("[data-mn-guides-count]");
  if (!filters) return;

  const rows = Array.prototype.slice.call(box.querySelectorAll(".mn-guide"));
  const categories = [];
  rows.forEach((row) => {
    const category = categoryOf(row);
    row.mnCategory = category ? category.key : "";
    if (category && !categories.some((c) => c.key === category.key)) {
      categories.push(category);
    }
  });
  if (categories.length < 2) return;

  const buttons = [];
  const showing = (shown) =>
    (translate("guides_count") || "Showing {shown} of {total}")
      .replace("{shown}", shown)
      .replace("{total}", rows.length);

  const select = (key) => {
    let shown = 0;
    rows.forEach((row) => {
      row.hidden = key !== "" && row.mnCategory !== key;
      if (!row.hidden) shown++;
    });
    buttons.forEach((button) =>
      button.setAttribute("aria-pressed", String(button.mnKey === key))
    );
    if (count) count.textContent = showing(shown);
  };

  const add = (key, name) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "mn-guides__filter";
    button.textContent = name;
    button.mnKey = key;
    button.setAttribute("aria-pressed", String(key === ""));
    button.addEventListener("click", () => select(key));
    filters.appendChild(button);
    buttons.push(button);
  };

  add("", translate("all_categories") || "All");
  categories.forEach((category) => add(category.key, category.name));
  filters.hidden = false;
  if (count) count.textContent = showing(rows.length);
}
