// Monora: the footer's categories column. The footer template doesn't get
// the category list, so it comes from the public Help Center API, in the
// visitor's language, and is kept in the session for a few minutes so
// each page doesn't ask again. Text is set with textContent only.

import { helpCenterLocale } from "./sideNav";

const CACHE_KEY = "monora-footer-categories";
const CACHE_MS = 10 * 60 * 1000;
const LIMIT = 5;

function readCache(key) {
  try {
    const cached = JSON.parse(window.sessionStorage.getItem(CACHE_KEY));
    if (cached && cached.key === key && Date.now() - cached.time < CACHE_MS) {
      return cached.items;
    }
  } catch (e) {
    // Storage can be blocked or hold something else; ask the API instead
  }
  return null;
}

function writeCache(key, items) {
  try {
    window.sessionStorage.setItem(
      CACHE_KEY,
      JSON.stringify({ key, time: Date.now(), items })
    );
  } catch (e) {
    // Storage can be blocked; the next page asks the API again
  }
}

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
  const locale = helpCenterLocale();
  // Signed-in visitors can see categories that others can't
  const key = `${locale}|${nav.getAttribute("data-mn-signed-in")}`;
  const cached = readCache(key);
  if (cached) {
    render(nav, cached);
    return;
  }
  fetch(`/api/v2/help_center/${locale}/categories.json?per_page=${LIMIT}`, {
    credentials: "same-origin",
    headers: { Accept: "application/json" },
  })
    .then((response) =>
      response.ok ? response.json() : Promise.reject(response.status)
    )
    .then((data) => {
      const items = (data.categories || [])
        .slice(0, LIMIT)
        .map((category) => ({ name: category.name, url: category.html_url }));
      writeCache(key, items);
      render(nav, items);
    })
    .catch(() => {
      // The column stays hidden while it has no links
    });
}
