// Monora's page behavior, bundled into script.js with the shared scripts.

import { applyTranslations } from "./i18n";
import {
  initModeToggle,
  initNotice,
  initStickyHeader,
  initMobileMenu,
} from "./header";
import { initPopularSearches, initTopicIcons, initReveal } from "./home";
import { initSideNav } from "./sideNav";
import { initFilterLists, initSearchButtons } from "./search";
import { initFaq, initHashTargets } from "./content";
import {
  initToc,
  initReadTime,
  initCopyLink,
  initCodeBlocks,
  initTables,
  initTabs,
  initPager,
  initTree,
  initSideDetails,
} from "./article";

window.addEventListener("DOMContentLoaded", () => {
  initSearchButtons();
  applyTranslations();
  initModeToggle();
  initNotice();
  initStickyHeader();
  initMobileMenu();
  initPopularSearches();
  initTopicIcons();
  initSideNav();
  initSideDetails();
  initTree();
  initFaq();
  initTabs();
  initCodeBlocks();
  initTables();
  initToc();
  initReadTime();
  initCopyLink();
  initPager();
  initFilterLists();
  initHashTargets();
  initReveal();
});
