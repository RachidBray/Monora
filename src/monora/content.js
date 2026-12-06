import { helpCenterLocale } from "./sideNav";
import { getJson } from "./api";
import { buildFilters } from "./filters";
import { translate } from "./i18n";

// Article content blocks that need script: FAQ questions that open and
// close, and opening whatever a link's #anchor points to.
//
// FAQ: any `.mn-faq` element in an article (or the whole article with the
// FAQ template). Its first heading level among direct children (h2, h3 or
// h4) is the question level; everything up to the next question is the
// answer. Without script, questions and answers simply show in full.

const CHEVRON =
  '<svg class="mn-icon mn-faq__icon" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';

let faqCount = 0;

export function buildFaq(container) {
  const first = container.querySelector(
    ":scope > h2, :scope > h3, :scope > h4"
  );
  if (!first) return;
  const level = Number(first.tagName.charAt(1));
  let answer = null;

  Array.prototype.slice.call(container.children).forEach((child) => {
    const match = /^H([1-6])$/.exec(child.tagName);
    const childLevel = match ? Number(match[1]) : 0;

    if (childLevel === level) {
      faqCount += 1;
      const id = "mn-faq-" + faqCount;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "mn-faq__toggle";
      button.id = id + "-q";
      button.setAttribute("aria-expanded", "false");
      button.setAttribute("aria-controls", id + "-a");
      // Links can't sit inside a button: keep their text only
      child.querySelectorAll("a").forEach((link) => {
        link.replaceWith(document.createTextNode(link.textContent));
      });
      while (child.firstChild) button.appendChild(child.firstChild);
      button.insertAdjacentHTML("beforeend", CHEVRON);
      child.appendChild(button);
      child.classList.add("mn-faq__question");

      answer = document.createElement("div");
      answer.className = "mn-faq__answer";
      answer.id = id + "-a";
      answer.setAttribute("hidden", "until-found");
      // Find in page opens the answer that holds the match
      answer.addEventListener("beforematch", () => setOpen(button, true));
      child.after(answer);
      button.addEventListener("click", () =>
        setOpen(button, button.getAttribute("aria-expanded") !== "true")
      );
    } else if (childLevel && childLevel < level) {
      // A higher heading ends the FAQ part
      answer = null;
    } else if (answer && child !== answer) {
      answer.appendChild(child);
    }
  });
  container.classList.add("is-ready");
}

function setOpen(button, open) {
  const answer = document.getElementById(button.getAttribute("aria-controls"));
  button.setAttribute("aria-expanded", String(open));
  if (!answer) return;
  if (open) answer.removeAttribute("hidden");
  else answer.setAttribute("hidden", "until-found");
}

export function initFaq() {
  document
    .querySelectorAll("[data-mn-doc-body].mn-faq, [data-mn-doc-body] .mn-faq")
    .forEach(buildFaq);
}

// Opens closed answers, accordions and tabs around the #anchor target
function revealTarget() {
  if (!window.location.hash) return;
  let target = null;
  try {
    target = document.getElementById(
      decodeURIComponent(window.location.hash.slice(1))
    );
  } catch (error) {
    return;
  }
  if (!target) return;
  const question = target.closest(".mn-faq__question");
  if (question) {
    const button = question.querySelector(".mn-faq__toggle");
    if (button) setOpen(button, true);
  }
  let node = target.parentElement;
  while (node) {
    if (node.classList.contains("mn-faq__answer")) {
      const button = document.querySelector(
        '[aria-controls="' + node.id + '"]'
      );
      if (button) setOpen(button, true);
    }
    if (node.tagName === "DETAILS") node.open = true;
    node = node.parentElement;
  }
  target.scrollIntoView();
}

export function initHashTargets() {
  revealTarget();
  window.addEventListener("hashchange", revealTarget);
}

// Release notes: the timeline starts at the first version's dot, not
// above an introduction that comes before it
export function initReleaseLines() {
  document.querySelectorAll(".mn-releases").forEach((box) => {
    const first = box.querySelector(":scope > h2, :scope > h3");
    if (!first || !first.previousElementSibling) return;
    const place = () => {
      const dot = parseFloat(window.getComputedStyle(first).fontSize) * 0.625;
      const top =
        first.getBoundingClientRect().top - box.getBoundingClientRect().top;
      box.style.setProperty(
        "--mn-rail-start",
        `${Math.max(0, Math.round(top + dot))}px`
      );
    };
    place();
    if ("ResizeObserver" in window) new ResizeObserver(place).observe(box);
  });
}

// Home page FAQ: the first articles of one or more sections (the "Home page
// FAQ" setting: IDs or section addresses, separated by commas) as questions
// that open, each in its own card. With several sections, each one is a topic
// filter. Hidden until the questions load, and if they can't.
const HOME_FAQ_LIMIT = 6;

function homeFaqSections(value) {
  const ids = [];
  value.split(",").forEach((part) => {
    const match = part.match(/sections\/(\d+)/) || part.match(/(\d{3,})/);
    if (match && ids.indexOf(match[1]) === -1) ids.push(match[1]);
  });
  return ids;
}

// One section and its first articles; a section that can't load is skipped
function loadFaqSection(locale, id) {
  return Promise.all([
    getJson(`/api/v2/help_center/${locale}/sections/${id}.json`),
    getJson(
      `/api/v2/help_center/${locale}/sections/${id}/articles.json?per_page=${
        HOME_FAQ_LIMIT + 1
      }&sort_by=position&sort_order=asc`
    ),
  ])
    .then(([sectionData, articleData]) => ({
      section: sectionData.section,
      articles: (articleData.articles || []).filter((a) => !a.draft),
    }))
    .catch(() => null);
}

function faqQuestion(list, article, key) {
  const question = document.createElement("h3");
  question.textContent = article.title;
  question.setAttribute("data-mn-faq-key", key);
  const answer = document.createElement("div");
  answer.className = "mn-prose mn-home-faq__answer";
  // The article as the help center shows it on its own page
  answer.innerHTML = article.body || "";
  const more = document.createElement("p");
  const link = document.createElement("a");
  link.href = article.html_url;
  link.textContent = translate("open_article") || "Open the article";
  more.className = "mn-home-faq__open";
  more.appendChild(link);
  answer.appendChild(more);
  list.appendChild(question);
  list.appendChild(answer);
}

// Puts each question and its answer in a card
function wrapFaqItems(list) {
  const items = [];
  Array.prototype.slice.call(list.children).forEach((child) => {
    if (!child.classList.contains("mn-faq__question")) return;
    const item = document.createElement("div");
    item.className = "mn-home-faq__item";
    item.mnKey = child.getAttribute("data-mn-faq-key");
    const answer = child.nextElementSibling;
    list.insertBefore(item, child);
    item.appendChild(child);
    if (answer && answer.classList.contains("mn-faq__answer")) {
      item.appendChild(answer);
    }
    items.push(item);
  });
  return items;
}

function initHomeFaqControls(box, items, groups) {
  const all = box.querySelector("[data-mn-home-faq-all]");
  const label = box.querySelector("[data-mn-home-faq-all-label]");
  const status = box.querySelector("[data-mn-home-faq-status]");
  const more = box.querySelector("[data-mn-home-faq-more]");
  const toggles = (visibleOnly) =>
    items
      .filter((item) => !visibleOnly || !item.hidden)
      .map((item) => item.querySelector(".mn-faq__toggle"))
      .filter(Boolean);

  // "Expand all" until every question shown is open, then "Collapse all"
  const syncAll = () => {
    const shown = toggles(true);
    const open =
      shown.length > 0 &&
      shown.every((t) => t.getAttribute("aria-expanded") === "true");
    if (label) {
      label.textContent = open
        ? translate("collapse_all") || "Collapse all"
        : translate("expand_all") || "Expand all";
    }
    return open;
  };
  if (all) {
    all.addEventListener("click", () => {
      const open = !syncAll();
      toggles(true).forEach((toggle) => setOpen(toggle, open));
      syncAll();
    });
    box.addEventListener("click", (event) => {
      if (event.target.closest(".mn-faq__toggle")) syncAll();
    });
  }

  // "See all questions": the section shown, when it has more than six
  const syncMore = (key) => {
    if (!more) return;
    const group =
      key === ""
        ? groups.length === 1
          ? groups[0]
          : null
        : groups.find((g) => String(g.section.id) === key);
    more.hidden = !(group && group.articles.length > HOME_FAQ_LIMIT);
    if (group) more.href = group.section.html_url;
  };
  syncMore("");

  const filters = box.querySelector("[data-mn-home-faq-filters]");
  if (filters && groups.length > 1) {
    buildFilters(
      filters,
      groups.map((g) => ({ key: String(g.section.id), name: g.section.name })),
      (key) => {
        let shown = 0;
        items.forEach((item) => {
          item.hidden = key !== "" && item.mnKey !== key;
          if (!item.hidden) shown++;
        });
        if (status) {
          status.textContent = (
            translate("guides_count") || "Showing {shown} of {total}"
          )
            .replace("{shown}", shown)
            .replace("{total}", items.length);
        }
        syncMore(key);
        syncAll();
      }
    );
  }
}

export function initHomeFaq() {
  const box = document.querySelector("[data-mn-home-faq]");
  if (!box || !window.fetch) return;
  const ids = homeFaqSections(box.getAttribute("data-mn-home-faq") || "");
  const list = box.querySelector("[data-mn-home-faq-list]");
  if (!ids.length || !list) return;
  const locale = helpCenterLocale();
  Promise.all(ids.map((id) => loadFaqSection(locale, id))).then((results) => {
    const groups = results.filter(
      (r) => r && r.section && r.articles.length > 0
    );
    if (!groups.length) return;
    groups.forEach((group) =>
      group.articles
        .slice(0, HOME_FAQ_LIMIT)
        .forEach((article) =>
          faqQuestion(list, article, String(group.section.id))
        )
    );
    buildFaq(list);
    const items = wrapFaqItems(list);
    initHomeFaqControls(box, items, groups);
    box.hidden = false;
  });
}
