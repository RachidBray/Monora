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
