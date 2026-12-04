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
import { initFilterLists } from "./search";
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
  initTabs();
  initCodeBlocks();
  initTables();
  initToc();
  initReadTime();
  initCopyLink();
  initPager();
  initFilterLists();
  initReveal();
});
