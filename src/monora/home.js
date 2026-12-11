// Monora: popular searches, topic icons and the fade-in as sections scroll into view.

import { iconSvg, matchIcon, parseIconSetting, DEFAULT_ICON } from "./icons";

export function initPopularSearches() {
  const box = document.querySelector("[data-mn-popular]");
  if (!box) return;
  const form = document.querySelector(".mn-hero form[role='search']");
  const action = form ? form.getAttribute("action") : null;
  const list = box.querySelector("ul");
  const terms = (box.getAttribute("data-mn-popular") || "")
    .split(",")
    .map((term) => term.trim())
    .filter((term) => term.length > 0)
    .slice(0, 8);
  if (!action || !list || terms.length === 0) return;
  terms.forEach((term) => {
    const item = document.createElement("li");
    const link = document.createElement("a");
    link.href = `${action}?query=${encodeURIComponent(term)}`;
    link.textContent = term;
    item.appendChild(link);
    list.appendChild(item);
  });
  box.hidden = false;
}

export function initTopicIcons() {
  const lists = document.querySelectorAll("[data-mn-topic-icons]");
  lists.forEach((list) => {
    const map = parseIconSetting(list.getAttribute("data-mn-topic-icons"));
    const fallback = list.getAttribute("data-mn-icon-default") || DEFAULT_ICON;
    list.querySelectorAll("[data-mn-topic-id]").forEach((topic) => {
      const slot = topic.querySelector("[data-mn-icon]");
      if (!slot) return;
      const title =
        topic.getAttribute("data-mn-topic-name") ||
        (topic.querySelector(".mn-topic__title") || {}).textContent;
      const name =
        matchIcon(map, topic.getAttribute("data-mn-topic-id"), title) ||
        fallback;
      slot.innerHTML = iconSvg(name, 24);
    });
  });
}

// Sections fade in once. Content stays visible without the script, and
// when animations are off or the visitor prefers less motion.
export function initReveal() {
  const root = document.documentElement;
  const allowed =
    root.getAttribute("data-motion") !== "off" &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!allowed || !("IntersectionObserver" in window)) return;
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { rootMargin: "0px 0px -5% 0px" }
  );
  // What's already on screen is shown at once: hiding it to fade it in
  // would only delay the first paint of the page's main content
  const fold = window.innerHeight;
  document.querySelectorAll(".mn-reveal").forEach((element) => {
    if (element.getBoundingClientRect().top < fold) {
      element.classList.add("is-visible");
    } else {
      observer.observe(element);
    }
  });
  root.classList.add("mn-reveal-ready");
}

// Recent activity on the home page: Zendesk draws the heading after the page
// loads, so the intro line waits in the template (hidden) and moves under the
// heading once it's there
export function initRecentIntro() {
  document.querySelectorAll("[data-mn-recent-intro]").forEach(function (intro) {
    const box = intro.parentElement;
    function place() {
      const header = box.querySelector(".recent-activity-header");
      if (!header) return false;
      header.insertAdjacentElement("afterend", intro);
      intro.hidden = false;
      return true;
    }
    if (place()) return;
    const observer = new MutationObserver(function () {
      if (place()) observer.disconnect();
    });
    observer.observe(box, { childList: true, subtree: true });
  });
}
