// Monora's page behavior, bundled into script.js with the shared scripts.

import { applyTranslations } from "./i18n";
import {
  initModeToggle,
  initNotice,
  initStickyHeader,
  initMobileMenu,
  initYear,
} from "./header";
import {
  initPopularSearches,
  initTopicIcons,
  initReveal,
  initRecentIntro,
} from "./home";
import { initSideNav } from "./sideNav";
import { initFooterCategories } from "./footer";
import { initGuides } from "./guides";
import { initFilterLists, initSearchButtons } from "./search";
import {
  initFaq,
  initHashTargets,
  initReleaseLines,
  initHomeFaq,
} from "./content";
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
  initVoteNames,
} from "./article";

window.addEventListener("DOMContentLoaded", () => {
  initSearchButtons();
  initYear();
  applyTranslations();
  initModeToggle();
  initNotice();
  initStickyHeader();
  initMobileMenu();
  initPopularSearches();
  initTopicIcons();
  initRecentIntro();
  initSideNav();
  initFooterCategories();
  initSideDetails();
  initTree();
  initFaq();
  initHomeFaq();
  initGuides();
  initReleaseLines();
  initTabs();
  initCodeBlocks();
  initTables();
  initToc();
  initReadTime();
  initVoteNames();
  initCopyLink();
  initPager();
  initFilterLists();
  initHashTargets();
  initReveal();
});
