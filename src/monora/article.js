// Monora: article page behavior. Contents list with the current heading
// highlighted, reading time, copy link, code copy buttons, scrollable tables,
// tabs written by authors, previous/next links and the article tree.

import { translate } from "./i18n";

function announce(message) {
  const region = document.querySelector("[data-mn-announcer]");
  if (!region) return;
  region.textContent = "";
  window.setTimeout(() => {
    region.textContent = message;
  }, 50);
}

function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(text);
  }
  return new Promise((resolve, reject) => {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    if (ok) resolve();
    else reject(new Error("copy failed"));
  });
}

function slug(text, index) {
  const base = text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9À-￿]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `mn-${base || "section"}-${index + 1}`;
}

export function initToc() {
  const body = document.querySelector("[data-mn-doc-body]");
  const boxes = document.querySelectorAll("[data-mn-toc]");
  if (!body || boxes.length === 0) return;
  const headings = Array.from(body.querySelectorAll("h2"));
  if (headings.length < 2) return;

  headings.forEach((heading, index) => {
    if (!heading.id) heading.id = slug(heading.textContent, index);
  });
  boxes.forEach((box) => {
    const list = box.querySelector("[data-mn-toc-list]");
    headings.forEach((heading) => {
      const item = document.createElement("li");
      const link = document.createElement("a");
      link.href = `#${heading.id}`;
      link.textContent = heading.textContent;
      item.appendChild(link);
      list.appendChild(item);
    });
    box.hidden = false;
    // The folded list closes after a heading is chosen
    if (box.tagName === "DETAILS") {
      box.addEventListener("click", (event) => {
        if (event.target.closest("a")) box.open = false;
      });
    }
  });

  const links = Array.from(document.querySelectorAll("[data-mn-toc-list] a"));
  let active = null;
  let ticking = false;
  const update = () => {
    ticking = false;
    const offset = 120;
    let current = headings[0];
    for (let i = 0; i < headings.length; i++) {
      if (headings[i].getBoundingClientRect().top - offset <= 0)
        current = headings[i];
      else break;
    }
    if (body.getBoundingClientRect().bottom < window.innerHeight * 0.6) {
      current = headings[headings.length - 1];
    }
    if (current.id === active) return;
    active = current.id;
    links.forEach((link) => {
      if (link.getAttribute("href") === `#${active}`)
        link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  };
  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    },
    { passive: true }
  );
  update();
}

export function initReadTime() {
  const slot = document.querySelector("[data-mn-read-time]");
  const body = document.querySelector("[data-mn-doc-body]");
  if (!slot || !body) return;
  const words = body.textContent.trim().split(/\s+/).length;
  const minutes = Math.max(1, Math.round(words / 200));
  slot.textContent = (translate("min_read") || "{n} min read").replace(
    "{n}",
    minutes
  );
  slot.hidden = false;
}

function flashDone(button) {
  button.classList.add("is-done");
  window.clearTimeout(button.mnTimer);
  button.mnTimer = window.setTimeout(
    () => button.classList.remove("is-done"),
    2000
  );
}

export function initCopyLink() {
  const button = document.querySelector("[data-mn-copy-link]");
  if (!button) return;
  button.addEventListener("click", () => {
    copyText(window.location.href.split("#")[0]).then(() => {
      flashDone(button);
      announce(translate("link_copied") || "Link copied");
    });
  });
}

// Every code block gets a bar with a copy button
export function initCodeBlocks() {
  const body = document.querySelector("[data-mn-doc-body]");
  if (!body) return;
  body.querySelectorAll("pre").forEach((pre) => {
    if (pre.closest(".mn-code")) return;
    const figure = document.createElement("div");
    figure.className = "mn-code";
    const bar = document.createElement("div");
    bar.className = "mn-code__bar";
    const button = document.createElement("button");
    button.type = "button";
    button.className = "mn-code__copy";
    const label = document.createElement("span");
    label.textContent = translate("copy") || "Copy";
    button.appendChild(label);
    bar.appendChild(button);
    pre.parentNode.insertBefore(figure, pre);
    figure.appendChild(bar);
    figure.appendChild(pre);
    pre.setAttribute("tabindex", "0");
    button.addEventListener("click", () => {
      copyText(pre.innerText).then(() => {
        label.textContent = translate("copied") || "Copied";
        announce(translate("copied") || "Copied");
        window.setTimeout(() => {
          label.textContent = translate("copy") || "Copy";
        }, 2000);
      });
    });
  });
}

// Wide tables scroll sideways and stay reachable by keyboard
export function initTables() {
  const body = document.querySelector("[data-mn-doc-body]");
  if (!body) return;
  body.querySelectorAll("table").forEach((table, index) => {
    if (table.parentElement.classList.contains("mn-table-wrap")) return;
    const wrap = document.createElement("div");
    wrap.className = "mn-table-wrap";
    wrap.setAttribute("tabindex", "0");
    wrap.setAttribute("role", "region");
    const caption = table.querySelector("caption");
    if (caption) {
      if (!caption.id) caption.id = `mn-table-caption-${index + 1}`;
      wrap.setAttribute("aria-labelledby", caption.id);
    } else {
      wrap.setAttribute("aria-label", `Table ${index + 1}`);
    }
    table.parentNode.insertBefore(wrap, table);
    wrap.appendChild(table);
  });
}

// Authors write tabs as a block with class "mn-tabs" holding a heading
// (h3 or h4) before each tab's content. This turns them into real tabs.
export function initTabs() {
  const body = document.querySelector("[data-mn-doc-body]");
  if (!body) return;
  body.querySelectorAll(".mn-tabs").forEach((block, blockIndex) => {
    const headings = Array.from(block.children).filter((el) =>
      /^H[34]$/.test(el.tagName)
    );
    if (headings.length < 2) return;
    const list = document.createElement("div");
    list.className = "mn-tabs__list";
    list.setAttribute("role", "tablist");
    const tabs = [];
    const panels = [];
    headings.forEach((heading, i) => {
      const id = `mn-tabs-${blockIndex + 1}-${i + 1}`;
      const tab = document.createElement("button");
      tab.type = "button";
      tab.className = "mn-tabs__tab";
      tab.setAttribute("role", "tab");
      tab.id = `${id}-tab`;
      tab.setAttribute("aria-controls", `${id}-panel`);
      tab.textContent = heading.textContent;
      const panel = document.createElement("div");
      panel.className = "mn-tabs__panel";
      panel.setAttribute("role", "tabpanel");
      panel.id = `${id}-panel`;
      panel.setAttribute("aria-labelledby", tab.id);
      panel.setAttribute("tabindex", "0");
      let next = heading.nextElementSibling;
      while (next && !/^H[34]$/.test(next.tagName)) {
        const move = next;
        next = next.nextElementSibling;
        panel.appendChild(move);
      }
      heading.remove();
      list.appendChild(tab);
      tabs.push(tab);
      panels.push(panel);
    });
    block.innerHTML = "";
    block.appendChild(list);
    panels.forEach((panel) => block.appendChild(panel));

    const select = (index, focus) => {
      tabs.forEach((tab, i) => {
        tab.setAttribute("aria-selected", String(i === index));
        tab.tabIndex = i === index ? 0 : -1;
        panels[i].hidden = i !== index;
      });
      if (focus) tabs[index].focus();
    };
    tabs.forEach((tab, i) => {
      tab.addEventListener("click", () => select(i));
      tab.addEventListener("keydown", (event) => {
        const rtl = document.documentElement.getAttribute("dir") === "rtl";
        const step = rtl ? -1 : 1;
        let target = null;
        if (event.key === "ArrowRight") target = i + step;
        else if (event.key === "ArrowLeft") target = i - step;
        else if (event.key === "Home") target = 0;
        else if (event.key === "End") target = tabs.length - 1;
        if (target === null) return;
        event.preventDefault();
        select((target + tabs.length) % tabs.length, true);
      });
    });
    select(0);
  });
}

// Previous and next articles in the section
export function initPager() {
  const pager = document.querySelector("[data-mn-pager]");
  if (!pager) return;
  const links = Array.from(pager.querySelectorAll("[data-mn-pager-source] a"));
  const current = pager.getAttribute("data-mn-current-article");
  const index = links.findIndex(
    (link) => link.getAttribute("data-mn-id") === current
  );
  if (index < 0) return;
  const build = (link, kind) => {
    const card = document.createElement("a");
    card.className = `mn-pager__${kind}`;
    card.href = link.getAttribute("href");
    card.rel = kind;
    const label = document.createElement("span");
    label.className = "mn-pager__label";
    label.textContent = pager.getAttribute(`data-mn-label-${kind}`);
    const title = document.createElement("span");
    title.className = "mn-pager__title";
    title.textContent = link.textContent;
    card.appendChild(label);
    card.appendChild(title);
    pager.appendChild(card);
  };
  if (index > 0) build(links[index - 1], "prev");
  if (index < links.length - 1) build(links[index + 1], "next");
  pager.hidden = index === 0 && index === links.length - 1;
}

// Article tree: the category's other sections, their articles loaded when opened
export function initTree() {
  const tree = document.querySelector("[data-mn-tree]");
  if (!tree || !window.fetch) return;
  const links = document.querySelectorAll(".breadcrumbs a");
  let categoryId = null;
  let categoryName = "";
  for (let i = 0; i < links.length; i++) {
    const match = links[i].getAttribute("href").match(/\/categories\/(\d+)/);
    if (match) {
      categoryId = match[1];
      categoryName = links[i].textContent.trim();
    }
  }
  if (!categoryId) return;
  const title = tree.querySelector("[data-mn-side-nav-title]");
  if (title && categoryName) title.textContent = categoryName;

  const locale = (
    document.documentElement.getAttribute("lang") || "en-us"
  ).toLowerCase();
  const api = `/api/v2/help_center/${locale}`;
  const currentSection = tree.getAttribute("data-mn-current-section");
  const list = tree.querySelector("[data-mn-tree-list]");
  const currentItem = list.firstElementChild;
  const chevron =
    '<svg class="mn-icon mn-disclosure__chevron" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';

  const getJson = (url) =>
    fetch(url, {
      credentials: "same-origin",
      headers: { Accept: "application/json" },
    }).then((response) =>
      response.ok ? response.json() : Promise.reject(response.status)
    );

  getJson(`${api}/categories/${categoryId}/sections.json?per_page=100`)
    .then((data) => {
      const sections = (data.sections || []).filter(
        (s) => !s.parent_section_id
      );
      let before = true;
      sections.forEach((section) => {
        if (String(section.id) === currentSection) {
          before = false;
          return;
        }
        const item = document.createElement("li");
        const details = document.createElement("details");
        details.className = "mn-disclosure";
        const summary = document.createElement("summary");
        summary.innerHTML = chevron;
        const name = document.createElement("span");
        name.textContent = section.name;
        summary.appendChild(name);
        const articles = document.createElement("ul");
        articles.setAttribute("role", "list");
        details.appendChild(summary);
        details.appendChild(articles);
        item.appendChild(details);
        if (before) list.insertBefore(item, currentItem);
        else list.appendChild(item);

        details.addEventListener("toggle", () => {
          if (!details.open || details.mnLoaded) return;
          details.mnLoaded = true;
          getJson(
            `${api}/sections/${section.id}/articles.json?per_page=100&sort_by=position&sort_order=asc`
          )
            .then((result) => {
              (result.articles || []).forEach((article) => {
                const li = document.createElement("li");
                const a = document.createElement("a");
                a.href = article.html_url;
                a.textContent = article.title;
                li.appendChild(a);
                articles.appendChild(li);
              });
            })
            .catch(() => {
              details.mnLoaded = false;
            });
        });
      });
    })
    .catch(() => {
      // The current section stays; the others just don't show
    });
}

// Sidebars are open on wide screens and folded into a button on phones
export function initSideDetails() {
  const all = document.querySelectorAll("[data-mn-side-details]");
  if (all.length === 0) return;
  const wide = window.matchMedia("(min-width: 64rem)");
  const sync = () =>
    all.forEach((details) => {
      details.open = wide.matches;
    });
  wide.addEventListener("change", sync);
  sync();
}

// Zendesk's vote buttons show "Yes" and "No" but are named "This article
// was helpful" and "This article was not helpful", so people using speech
// input can't say what they see (WCAG 2.5.3). The group around the buttons
// already names the question, so each button keeps its visible text as its
// name, also if Zendesk sets the label again after a vote.
export function initVoteNames() {
  document.querySelectorAll(".mn-vote__button").forEach((button) => {
    const useVisibleText = () => {
      if (button.hasAttribute("aria-label")) {
        button.removeAttribute("aria-label");
      }
    };
    useVisibleText();
    if ("MutationObserver" in window) {
      new MutationObserver(useVisibleText).observe(button, {
        attributes: true,
        attributeFilter: ["aria-label"],
      });
    }
  });
}
