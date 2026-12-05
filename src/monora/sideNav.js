// Monora: sidebar with the other topics (category page) or the category's
// sections (section and article pages). Templates don't get these lists, so
// they come from the public Help Center API, in the visitor's language.
// Text is set with textContent only.

const API = "/api/v2/help_center";
const MAX_PAGES = 5;

export function helpCenterLocale() {
  return (
    document.documentElement.getAttribute("lang") || "en-us"
  ).toLowerCase();
}

// Follows next_page, so long lists aren't cut at 100 items
function fetchAll(url, key, items, page) {
  return fetch(url, {
    credentials: "same-origin",
    headers: { Accept: "application/json" },
  })
    .then((response) =>
      response.ok ? response.json() : Promise.reject(response.status)
    )
    .then((data) => {
      const all = items.concat(data[key] || []);
      if (data.next_page && page < MAX_PAGES) {
        return fetchAll(data.next_page, key, all, page + 1);
      }
      return all;
    });
}

function categoryFromBreadcrumbs() {
  const links = document.querySelectorAll(".breadcrumbs a");
  for (let i = 0; i < links.length; i++) {
    const match = links[i].getAttribute("href").match(/\/categories\/(\d+)/);
    if (match) return { id: match[1], name: links[i].textContent.trim() };
  }
  return null;
}

function render(nav, items, currentId) {
  const list = nav.querySelector("ul");
  items.forEach((item) => {
    const li = document.createElement("li");
    const link = document.createElement("a");
    link.href = item.html_url;
    link.textContent = item.name;
    if (String(item.id) === currentId)
      link.setAttribute("aria-current", "page");
    li.appendChild(link);
    list.appendChild(li);
  });
  nav.hidden = items.length === 0;
}

export function initSideNav() {
  const nav = document.querySelector("[data-mn-side-nav]");
  if (!nav || !window.fetch) return;
  const kind = nav.getAttribute("data-mn-side-nav");
  const currentId = nav.getAttribute("data-mn-current-id");
  const locale = helpCenterLocale();
  let request;

  if (kind === "categories") {
    request = fetchAll(
      `${API}/${locale}/categories.json?per_page=100`,
      "categories",
      [],
      1
    );
  } else {
    const category = categoryFromBreadcrumbs();
    if (!category) return;
    const title = nav.querySelector("[data-mn-side-nav-title]");
    if (title && category.name) title.textContent = category.name;
    request = fetchAll(
      `${API}/${locale}/categories/${category.id}/sections.json?per_page=100`,
      "sections",
      [],
      1
    ).then((sections) =>
      sections.filter((section) => !section.parent_section_id)
    );
  }

  request
    .then((items) => render(nav, items, currentId))
    .catch(() => {
      nav.hidden = true;
    });
}
