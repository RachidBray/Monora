// Monora: the footer's categories column. The footer template doesn't get
// the category list, so it comes from the public Help Center API, in the
// visitor's language. Text is set with textContent only.

import { getJson } from "./api";
import { helpCenterLocale } from "./sideNav";

const LIMIT = 5;

function render(nav, items) {
  const list = nav.querySelector("ul");
  if (!list) return;
  items.forEach((item) => {
    const li = document.createElement("li");
    const link = document.createElement("a");
    link.href = item.url;
    link.textContent = item.name;
    li.appendChild(link);
    list.appendChild(li);
  });
}

export function initFooterCategories() {
  const nav = document.querySelector("[data-mn-footer-categories]");
  if (!nav || !window.fetch) return;
  getJson(
    `/api/v2/help_center/${helpCenterLocale()}/categories.json?per_page=${LIMIT}`
  )
    .then((data) => {
      const items = (data.categories || [])
        .slice(0, LIMIT)
        .map((category) => ({ name: category.name, url: category.html_url }));
      render(nav, items);
    })
    .catch(() => {
      // The column stays hidden while it has no links
    });
}
