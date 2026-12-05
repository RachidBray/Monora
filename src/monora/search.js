// Search results: long filter lists show five items and a "show more" button
const VISIBLE = 5;

export function initFilterLists() {
  document.querySelectorAll("[data-mn-filter-list]").forEach((list) => {
    const items = list.querySelectorAll(":scope > li");
    const more = list.parentNode.querySelector("[data-mn-filter-more]");
    if (!more || items.length <= VISIBLE + 1) return;
    // Keep the list open when the selected filter would be hidden
    for (let i = VISIBLE; i < items.length; i++) {
      if (items[i].querySelector('[aria-current="page"]')) return;
    }
    for (let i = VISIBLE; i < items.length; i++) {
      items[i].setAttribute("data-mn-filter-extra", "");
    }
    more.hidden = false;
    more.addEventListener("click", () => {
      list.classList.add("is-expanded");
      more.remove();
      const first = items[VISIBLE].querySelector("a");
      if (first) first.focus();
    });
  });
}

// The search helper's submit is an <input>, which can't hold an icon.
// Swap it for a button with the same name, value and label, plus an arrow.
const ARROW =
  '<svg class="mn-icon mn-icon--dir" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

export function initSearchButtons() {
  document
    .querySelectorAll('.mn-search-box input[type="submit"]')
    .forEach((input) => {
      const button = document.createElement("button");
      button.type = "submit";
      button.className = "mn-search-submit";
      if (input.name) {
        button.name = input.name;
        button.value = input.value;
      }
      const label = document.createElement("span");
      label.className = "mn-search-submit__label";
      label.textContent = input.value;
      button.appendChild(label);
      button.insertAdjacentHTML("beforeend", ARROW);
      input.replaceWith(button);
    });
}
