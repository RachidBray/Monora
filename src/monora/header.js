// Monora: dark mode switch, announcement bar, sticky header line, mobile menu.

const MODE_KEY = "monora-color-mode";
const NOTICE_KEY = "monora-notice-dismissed";

function motionAllowed() {
  const root = document.documentElement;
  return (
    root.getAttribute("data-motion") !== "off" &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function save(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch (e) {
    // Storage can be blocked; the choice then lasts for this page only
  }
}

export function initModeToggle() {
  const root = document.documentElement;
  const toggle = document.querySelector("[data-mn-mode-toggle]");
  if (!toggle) return;
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)");
  const isDark = () => {
    const mode = root.getAttribute("data-mode");
    return mode ? mode === "dark" : prefersDark.matches;
  };
  const sync = () => toggle.setAttribute("aria-pressed", String(isDark()));

  toggle.addEventListener("click", () => {
    const next = isDark() ? "light" : "dark";
    const apply = () => {
      root.setAttribute("data-mode", next);
      sync();
    };
    save(MODE_KEY, next);
    // A hidden tab has no frames to animate, and the browser skips the
    // transition there, so switch straight away
    if (document.startViewTransition && motionAllowed() && !document.hidden) {
      document.startViewTransition(apply).ready.catch(() => {});
    } else {
      apply();
    }
  });
  prefersDark.addEventListener("change", sync);
  sync();
}

export function initNotice() {
  const notice = document.querySelector("[data-mn-notice]");
  if (!notice) return;
  const close = notice.querySelector("[data-mn-notice-close]");
  if (!close) return;
  close.addEventListener("click", () => {
    save(
      NOTICE_KEY,
      document.documentElement.getAttribute("data-mn-notice-id") || ""
    );
    const hide = () => {
      notice.hidden = true;
      const brand = document.querySelector(".mn-brand");
      if (brand) brand.focus();
    };
    if (motionAllowed() && notice.animate) {
      notice.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 150,
      }).onfinish = hide;
    } else {
      hide();
    }
  });
}

export function initStickyHeader() {
  const header = document.querySelector("[data-mn-header]");
  const sentinel = document.querySelector("[data-mn-header-sentinel]");
  if (!header || !sentinel || !("IntersectionObserver" in window)) return;
  new IntersectionObserver((entries) => {
    header.classList.toggle("is-scrolled", !entries[0].isIntersecting);
  }).observe(sentinel);
}

export function initMobileMenu() {
  const toggle = document.querySelector("[data-mn-menu-toggle]");
  const menu = document.getElementById("mn-mobile-menu");
  if (!toggle || !menu) return;
  const setOpen = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    menu.hidden = !open;
  };
  toggle.addEventListener("click", () => {
    setOpen(toggle.getAttribute("aria-expanded") !== "true");
  });
  document.addEventListener("keydown", (event) => {
    if (
      event.key === "Escape" &&
      toggle.getAttribute("aria-expanded") === "true"
    ) {
      setOpen(false);
      toggle.focus();
    }
  });
  window
    .matchMedia("(min-width: 768px)")
    .addEventListener("change", (event) => {
      if (event.matches) setOpen(false);
    });
}

// The year in the footer's copyright line
export function initYear() {
  const year = String(new Date().getFullYear());
  document.querySelectorAll("[data-mn-year]").forEach((element) => {
    element.textContent = year;
  });
}
