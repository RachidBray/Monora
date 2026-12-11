(function () {
  'use strict';

  // Key map
  const ENTER = 13;
  const ESCAPE = 27;

  function toggleNavigation(toggle, menu) {
    const isExpanded = menu.getAttribute("aria-expanded") === "true";
    menu.setAttribute("aria-expanded", !isExpanded);
    toggle.setAttribute("aria-expanded", !isExpanded);
  }

  function closeNavigation(toggle, menu) {
    menu.setAttribute("aria-expanded", false);
    toggle.setAttribute("aria-expanded", false);
    toggle.focus();
  }

  // Collapsible elements track their expanded state on the toggle button only;
  // aria-expanded is not valid on the wrapping div/nav, so a class is used for styling
  function toggleCollapsible(toggle, element) {
    const isExpanded = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", !isExpanded);
    element.classList.toggle("expanded", !isExpanded);
  }

  function closeCollapsible(toggle, element) {
    toggle.setAttribute("aria-expanded", false);
    element.classList.remove("expanded");
    toggle.focus();
  }

  // Navigation

  window.addEventListener("DOMContentLoaded", () => {
    const menuButton = document.querySelector(".header .menu-button-mobile");
    const menuList = document.querySelector("#user-nav-mobile");

    // Monora's header has its own mobile menu (src/monora.js)
    if (menuButton && menuList) {
      menuButton.addEventListener("click", (event) => {
        event.stopPropagation();
        toggleNavigation(menuButton, menuList);
      });

      menuList.addEventListener("keyup", (event) => {
        if (event.keyCode === ESCAPE) {
          event.stopPropagation();
          closeNavigation(menuButton, menuList);
        }
      });
    }

    // Toggles expanded aria to collapsible elements
    const collapsible = document.querySelectorAll(
      ".collapsible-nav, .collapsible-sidebar"
    );

    collapsible.forEach((element) => {
      const toggle = element.querySelector(
        ".collapsible-nav-toggle, .collapsible-sidebar-toggle"
      );

      element.addEventListener("click", () => {
        toggleCollapsible(toggle, element);
      });

      element.addEventListener("keyup", (event) => {
        console.log("escape");
        if (event.keyCode === ESCAPE) {
          closeCollapsible(toggle, element);
        }
      });
    });

    // If multibrand search has more than 5 help centers or categories collapse the list
    const multibrandFilterLists = document.querySelectorAll(
      ".multibrand-filter-list"
    );
    multibrandFilterLists.forEach((filter) => {
      if (filter.children.length > 6) {
        // Display the show more button
        const trigger = filter.querySelector(".see-all-filters");
        trigger.setAttribute("aria-hidden", false);

        // Add event handler for click
        trigger.addEventListener("click", (event) => {
          event.stopPropagation();
          trigger.parentNode.removeChild(trigger);
          filter.classList.remove("multibrand-filter-list--collapsed");
        });
      }
    });
  });

  const isPrintableChar = (str) => {
    return str.length === 1 && str.match(/^\S$/);
  };

  function Dropdown(toggle, menu) {
    this.toggle = toggle;
    this.menu = menu;

    this.menuPlacement = {
      top: menu.classList.contains("dropdown-menu-top"),
      end: menu.classList.contains("dropdown-menu-end"),
    };

    this.toggle.addEventListener("click", this.clickHandler.bind(this));
    this.toggle.addEventListener("keydown", this.toggleKeyHandler.bind(this));
    this.menu.addEventListener("keydown", this.menuKeyHandler.bind(this));
    document.body.addEventListener("click", this.outsideClickHandler.bind(this));

    const toggleId = this.toggle.getAttribute("id") || crypto.randomUUID();
    const menuId = this.menu.getAttribute("id") || crypto.randomUUID();

    this.toggle.setAttribute("id", toggleId);
    this.menu.setAttribute("id", menuId);

    this.toggle.setAttribute("aria-controls", menuId);
    this.menu.setAttribute("aria-labelledby", toggleId);

    if (!this.toggle.hasAttribute("aria-haspopup")) {
      this.toggle.setAttribute("aria-haspopup", "true");
    }

    if (!this.toggle.hasAttribute("aria-expanded")) {
      this.toggle.setAttribute("aria-expanded", "false");
    }

    this.toggleIcon = this.toggle.querySelector(".dropdown-chevron-icon");
    if (this.toggleIcon) {
      this.toggleIcon.setAttribute("aria-hidden", "true");
    }

    this.menu.setAttribute("tabindex", -1);
    this.menuItems.forEach((menuItem) => {
      menuItem.tabIndex = -1;
    });

    this.focusedIndex = -1;
  }

  Dropdown.prototype = {
    get isExpanded() {
      return this.toggle.getAttribute("aria-expanded") === "true";
    },

    get menuItems() {
      return Array.prototype.slice.call(
        this.menu.querySelectorAll("[role='menuitem'], [role='menuitemradio']")
      );
    },

    dismiss: function () {
      if (!this.isExpanded) return;

      this.toggle.setAttribute("aria-expanded", "false");
      this.menu.classList.remove("dropdown-menu-end", "dropdown-menu-top");
      this.focusedIndex = -1;
    },

    open: function () {
      if (this.isExpanded) return;

      this.toggle.setAttribute("aria-expanded", "true");
      this.handleOverflow();
    },

    handleOverflow: function () {
      var rect = this.menu.getBoundingClientRect();

      var overflow = {
        right: rect.left < 0 || rect.left + rect.width > window.innerWidth,
        bottom: rect.top < 0 || rect.top + rect.height > window.innerHeight,
      };

      if (overflow.right || this.menuPlacement.end) {
        this.menu.classList.add("dropdown-menu-end");
      }

      if (overflow.bottom || this.menuPlacement.top) {
        this.menu.classList.add("dropdown-menu-top");
      }

      if (this.menu.getBoundingClientRect().top < 0) {
        this.menu.classList.remove("dropdown-menu-top");
      }
    },

    focusByIndex: function (index) {
      if (!this.menuItems.length) return;

      this.menuItems.forEach((item, itemIndex) => {
        if (itemIndex === index) {
          item.tabIndex = 0;
          item.focus();
        } else {
          item.tabIndex = -1;
        }
      });

      this.focusedIndex = index;
    },

    focusFirstMenuItem: function () {
      this.focusByIndex(0);
    },

    focusLastMenuItem: function () {
      this.focusByIndex(this.menuItems.length - 1);
    },

    focusNextMenuItem: function (currentItem) {
      if (!this.menuItems.length) return;

      const currentIndex = this.menuItems.indexOf(currentItem);
      const nextIndex = (currentIndex + 1) % this.menuItems.length;

      this.focusByIndex(nextIndex);
    },

    focusPreviousMenuItem: function (currentItem) {
      if (!this.menuItems.length) return;

      const currentIndex = this.menuItems.indexOf(currentItem);
      const previousIndex =
        currentIndex <= 0 ? this.menuItems.length - 1 : currentIndex - 1;

      this.focusByIndex(previousIndex);
    },

    focusByChar: function (currentItem, char) {
      char = char.toLowerCase();

      const itemChars = this.menuItems.map((menuItem) =>
        menuItem.textContent.trim()[0].toLowerCase()
      );

      const startIndex =
        (this.menuItems.indexOf(currentItem) + 1) % this.menuItems.length;

      // look up starting from current index
      let index = itemChars.indexOf(char, startIndex);

      // if not found, start from start
      if (index === -1) {
        index = itemChars.indexOf(char, 0);
      }

      if (index > -1) {
        this.focusByIndex(index);
      }
    },

    outsideClickHandler: function (e) {
      if (
        this.isExpanded &&
        !this.toggle.contains(e.target) &&
        !e.composedPath().includes(this.menu)
      ) {
        this.dismiss();
        this.toggle.focus();
      }
    },

    clickHandler: function (event) {
      event.stopPropagation();
      event.preventDefault();

      if (this.isExpanded) {
        this.dismiss();
        this.toggle.focus();
      } else {
        this.open();
        this.focusFirstMenuItem();
      }
    },

    toggleKeyHandler: function (e) {
      const key = e.key;

      switch (key) {
        case "Enter":
        case " ":
        case "ArrowDown":
        case "Down": {
          e.stopPropagation();
          e.preventDefault();

          this.open();
          this.focusFirstMenuItem();
          break;
        }
        case "ArrowUp":
        case "Up": {
          e.stopPropagation();
          e.preventDefault();

          this.open();
          this.focusLastMenuItem();
          break;
        }
        case "Esc":
        case "Escape": {
          e.stopPropagation();
          e.preventDefault();

          this.dismiss();
          this.toggle.focus();
          break;
        }
      }
    },

    menuKeyHandler: function (e) {
      const key = e.key;
      const currentElement = this.menuItems[this.focusedIndex];

      if (e.ctrlKey || e.altKey || e.metaKey) {
        return;
      }

      switch (key) {
        case "Esc":
        case "Escape": {
          e.stopPropagation();
          e.preventDefault();

          this.dismiss();
          this.toggle.focus();
          break;
        }
        case "ArrowDown":
        case "Down": {
          e.stopPropagation();
          e.preventDefault();

          this.focusNextMenuItem(currentElement);
          break;
        }
        case "ArrowUp":
        case "Up": {
          e.stopPropagation();
          e.preventDefault();
          this.focusPreviousMenuItem(currentElement);
          break;
        }
        case "Home":
        case "PageUp": {
          e.stopPropagation();
          e.preventDefault();
          this.focusFirstMenuItem();
          break;
        }
        case "End":
        case "PageDown": {
          e.stopPropagation();
          e.preventDefault();
          this.focusLastMenuItem();
          break;
        }
        case "Tab": {
          if (e.shiftKey) {
            e.stopPropagation();
            e.preventDefault();
            this.dismiss();
            this.toggle.focus();
          } else {
            this.dismiss();
          }
          break;
        }
        default: {
          if (isPrintableChar(key)) {
            e.stopPropagation();
            e.preventDefault();
            this.focusByChar(currentElement, key);
          }
        }
      }
    },
  };

  // Drodowns

  window.addEventListener("DOMContentLoaded", () => {
    const dropdowns = [];
    const dropdownToggles = document.querySelectorAll(".dropdown-toggle");

    dropdownToggles.forEach((toggle) => {
      const menu = toggle.nextElementSibling;
      if (menu && menu.classList.contains("dropdown-menu")) {
        dropdowns.push(new Dropdown(toggle, menu));
      }
    });
  });

  // Share

  window.addEventListener("DOMContentLoaded", () => {
    const links = document.querySelectorAll(".share a");
    links.forEach((anchor) => {
      anchor.addEventListener("click", (event) => {
        event.preventDefault();
        window.open(anchor.href, "", "height = 500, width = 500");
      });
    });
  });

  // Vanilla JS debounce function, by Josh W. Comeau:
  // https://www.joshwcomeau.com/snippets/javascript/debounce/
  function debounce(callback, wait) {
    let timeoutId = null;
    return (...args) => {
      window.clearTimeout(timeoutId);
      timeoutId = window.setTimeout(() => {
        callback.apply(null, args);
      }, wait);
    };
  }

  // Define variables for search field
  let searchFormFilledClassName = "search-has-value";
  let searchFormSelector = "form[role='search']";

  // Clear the search input, and then return focus to it
  function clearSearchInput(event) {
    event.target
      .closest(searchFormSelector)
      .classList.remove(searchFormFilledClassName);

    let input;
    if (event.target.tagName === "INPUT") {
      input = event.target;
    } else if (event.target.tagName === "BUTTON") {
      input = event.target.previousElementSibling;
    } else {
      input = event.target.closest("button").previousElementSibling;
    }
    input.value = "";
    input.focus();
  }

  // Have the search input and clear button respond
  // when someone presses the escape key, per:
  // https://twitter.com/adambsilver/status/1152452833234554880
  function clearSearchInputOnKeypress(event) {
    const searchInputDeleteKeys = ["Delete", "Escape"];
    if (searchInputDeleteKeys.includes(event.key)) {
      clearSearchInput(event);
    }
  }

  // Create an HTML button that all users -- especially keyboard users --
  // can interact with, to clear the search input.
  // To learn more about this, see:
  // https://adrianroselli.com/2019/07/ignore-typesearch.html#Delete
  // https://www.scottohara.me/blog/2022/02/19/custom-clear-buttons.html
  function buildClearSearchButton(inputId) {
    const button = document.createElement("button");
    button.setAttribute("type", "button");
    button.setAttribute("aria-controls", inputId);
    button.classList.add("clear-button");
    const buttonLabel = window.searchClearButtonLabelLocalized;
    const icon = `<svg xmlns='http://www.w3.org/2000/svg' width='12' height='12' focusable='false' role='img' viewBox='0 0 12 12' aria-label='${buttonLabel}'><path stroke='currentColor' stroke-linecap='round' stroke-width='2' d='M3 9l6-6m0 6L3 3'/></svg>`;
    button.innerHTML = icon;
    button.addEventListener("click", clearSearchInput);
    button.addEventListener("keyup", clearSearchInputOnKeypress);
    return button;
  }

  // Append the clear button to the search form
  function appendClearSearchButton(input, form) {
    const searchClearButton = buildClearSearchButton(input.id);
    form.append(searchClearButton);
    if (input.value.length > 0) {
      form.classList.add(searchFormFilledClassName);
    }
  }

  // Add a class to the search form when the input has a value;
  // Remove that class from the search form when the input doesn't have a value.
  // Do this on a delay, rather than on every keystroke.
  const toggleClearSearchButtonAvailability = debounce((event) => {
    const form = event.target.closest(searchFormSelector);
    form.classList.toggle(
      searchFormFilledClassName,
      event.target.value.length > 0
    );
  }, 200);

  // Search

  window.addEventListener("DOMContentLoaded", () => {
    // Set up clear functionality for the search field
    const searchForms = [...document.querySelectorAll(searchFormSelector)];
    const searchInputs = searchForms.map((form) =>
      form.querySelector("input[type='search']")
    );
    searchInputs.forEach((input) => {
      appendClearSearchButton(input, input.closest(searchFormSelector));
      input.addEventListener("keyup", clearSearchInputOnKeypress);
      input.addEventListener("keyup", toggleClearSearchButtonAvailability);
    });
  });

  const key = "returnFocusTo";

  function saveFocus() {
    const activeElementId = document.activeElement.getAttribute("id");
    sessionStorage.setItem(key, "#" + activeElementId);
  }

  function returnFocus() {
    const returnFocusTo = sessionStorage.getItem(key);
    if (returnFocusTo) {
      sessionStorage.removeItem("returnFocusTo");
      const returnFocusToEl = document.querySelector(returnFocusTo);
      returnFocusToEl && returnFocusToEl.focus && returnFocusToEl.focus();
    }
  }

  // Forms

  window.addEventListener("DOMContentLoaded", () => {
    // In some cases we should preserve focus after page reload
    returnFocus();

    // show form controls when the textarea receives focus or back button is used and value exists
    const commentContainerTextarea = document.querySelector(
      ".comment-container textarea"
    );
    const commentContainerFormControls = document.querySelector(
      ".comment-form-controls, .comment-ccs"
    );

    if (commentContainerTextarea) {
      commentContainerTextarea.addEventListener(
        "focus",
        function focusCommentContainerTextarea() {
          commentContainerFormControls.style.display = "block";
          commentContainerTextarea.removeEventListener(
            "focus",
            focusCommentContainerTextarea
          );
        }
      );

      if (commentContainerTextarea.value !== "") {
        commentContainerFormControls.style.display = "block";
      }
    }

    // Expand Request comment form when Add to conversation is clicked
    const showRequestCommentContainerTrigger = document.querySelector(
      ".request-container .comment-container .comment-show-container"
    );
    const requestCommentFields = document.querySelectorAll(
      ".request-container .comment-container .comment-fields"
    );
    const requestCommentSubmit = document.querySelector(
      ".request-container .comment-container .request-submit-comment"
    );

    if (showRequestCommentContainerTrigger) {
      showRequestCommentContainerTrigger.addEventListener("click", () => {
        showRequestCommentContainerTrigger.style.display = "none";
        Array.prototype.forEach.call(requestCommentFields, (element) => {
          element.style.display = "block";
        });
        requestCommentSubmit.style.display = "inline-block";

        if (commentContainerTextarea) {
          commentContainerTextarea.focus();
        }
      });
    }

    // Mark as solved button
    const requestMarkAsSolvedButton = document.querySelector(
      ".request-container .mark-as-solved:not([data-disabled])"
    );
    const requestMarkAsSolvedCheckbox = document.querySelector(
      ".request-container .comment-container input[type=checkbox]"
    );
    const requestCommentSubmitButton = document.querySelector(
      ".request-container .comment-container input[type=submit]"
    );

    if (requestMarkAsSolvedButton) {
      requestMarkAsSolvedButton.addEventListener("click", () => {
        requestMarkAsSolvedCheckbox.setAttribute("checked", true);
        requestCommentSubmitButton.disabled = true;
        requestMarkAsSolvedButton.setAttribute("data-disabled", true);
        requestMarkAsSolvedButton.form.submit();
      });
    }

    // Change Mark as solved text according to whether comment is filled
    const requestCommentTextarea = document.querySelector(
      ".request-container .comment-container textarea"
    );

    const usesWysiwyg =
      requestCommentTextarea &&
      requestCommentTextarea.dataset.helper === "wysiwyg";

    function isEmptyPlaintext(s) {
      return s.trim() === "";
    }

    function isEmptyHtml(xml) {
      const doc = new DOMParser().parseFromString(`<_>${xml}</_>`, "text/xml");
      const img = doc.querySelector("img");
      return img === null && isEmptyPlaintext(doc.children[0].textContent);
    }

    const isEmpty = usesWysiwyg ? isEmptyHtml : isEmptyPlaintext;

    if (requestCommentTextarea) {
      requestCommentTextarea.addEventListener("input", () => {
        if (isEmpty(requestCommentTextarea.value)) {
          if (requestMarkAsSolvedButton) {
            requestMarkAsSolvedButton.innerText =
              requestMarkAsSolvedButton.getAttribute("data-solve-translation");
          }
        } else {
          if (requestMarkAsSolvedButton) {
            requestMarkAsSolvedButton.innerText =
              requestMarkAsSolvedButton.getAttribute(
                "data-solve-and-submit-translation"
              );
          }
        }
      });
    }

    const selects = document.querySelectorAll(
      "#request-status-select, #request-organization-select"
    );

    selects.forEach((element) => {
      element.addEventListener("change", (event) => {
        event.stopPropagation();
        saveFocus();
        element.form.submit();
      });
    });

    // Submit requests filter form on search in the request list page
    const quickSearch = document.querySelector("#quick-search");
    if (quickSearch) {
      quickSearch.addEventListener("keyup", (event) => {
        if (event.keyCode === ENTER) {
          event.stopPropagation();
          saveFocus();
          quickSearch.form.submit();
        }
      });
    }

    // Submit organization form in the request page
    const requestOrganisationSelect = document.querySelector(
      "#request-organization select"
    );

    if (requestOrganisationSelect) {
      requestOrganisationSelect.addEventListener("change", () => {
        requestOrganisationSelect.form.submit();
      });

      requestOrganisationSelect.addEventListener("click", (e) => {
        // Prevents Ticket details collapsible-sidebar to close on mobile
        e.stopPropagation();
      });
    }

    // If there are any error notifications below an input field, focus that field
    const notificationElm = document.querySelector(".notification-error");
    if (
      notificationElm &&
      notificationElm.previousElementSibling &&
      typeof notificationElm.previousElementSibling.focus === "function"
    ) {
      notificationElm.previousElementSibling.focus();
    }
  });

  // Monora's own phrases, for text Zendesk's {{t}} helper doesn't cover.
  // Templates hold the English text with data-mn-t="key" (or data-mn-t-aria
  // for aria-label); this swaps in the visitor's language. Missing languages
  // keep the English text.

  const STRINGS = {
    how_can_we_help: {
      ar: "كيف يمكننا مساعدتك؟",
      bg: "Как можем да помогнем?",
      cs: "Jak vám můžeme pomoci?",
      da: "Hvordan kan vi hjælpe?",
      de: "Wie können wir helfen?",
      el: "Πώς μπορούμε να βοηθήσουμε;",
      es: "¿Cómo podemos ayudarte?",
      fi: "Miten voimme auttaa?",
      fr: "Comment pouvons-nous vous aider ?",
      he: "איך נוכל לעזור?",
      hi: "हम आपकी कैसे मदद कर सकते हैं?",
      hu: "Miben segíthetünk?",
      id: "Ada yang bisa kami bantu?",
      it: "Come possiamo aiutarti?",
      ja: "どのようなご用件ですか？",
      ko: "무엇을 도와드릴까요?",
      nl: "Hoe kunnen we helpen?",
      no: "Hvordan kan vi hjelpe?",
      pl: "Jak możemy pomóc?",
      pt: "Como podemos ajudar?",
      ro: "Cum vă putem ajuta?",
      ru: "Чем мы можем помочь?",
      sk: "Ako vám môžeme pomôcť?",
      sv: "Hur kan vi hjälpa till?",
      th: "เราช่วยอะไรคุณได้บ้าง",
      tr: "Size nasıl yardımcı olabiliriz?",
      uk: "Чим ми можемо допомогти?",
      vi: "Chúng tôi có thể giúp gì cho bạn?",
      "zh-cn": "我们能为您做些什么？",
      "zh-tw": "我們能為您做些什麼？",
    },
    popular_searches: {
      ar: "عمليات البحث الشائعة",
      bg: "Популярни търсения",
      cs: "Oblíbená hledání",
      da: "Populære søgninger",
      de: "Beliebte Suchen",
      el: "Δημοφιλείς αναζητήσεις",
      es: "Búsquedas populares",
      fi: "Suositut haut",
      fr: "Recherches populaires",
      he: "חיפושים פופולריים",
      hi: "लोकप्रिय खोजें",
      hu: "Népszerű keresések",
      id: "Pencarian populer",
      it: "Ricerche popolari",
      ja: "よく検索されるキーワード",
      ko: "인기 검색어",
      nl: "Populaire zoekopdrachten",
      no: "Populære søk",
      pl: "Popularne wyszukiwania",
      pt: "Pesquisas populares",
      ro: "Căutări populare",
      ru: "Популярные запросы",
      sk: "Obľúbené vyhľadávania",
      sv: "Populära sökningar",
      th: "การค้นหายอดนิยม",
      tr: "Popüler aramalar",
      uk: "Популярні запити",
      vi: "Tìm kiếm phổ biến",
      "zh-cn": "热门搜索",
      "zh-tw": "熱門搜尋",
    },
    still_need_help: {
      ar: "هل ما زلت بحاجة إلى مساعدة؟",
      bg: "Все още имате нужда от помощ?",
      cs: "Stále potřebujete pomoc?",
      da: "Har du stadig brug for hjælp?",
      de: "Brauchen Sie weitere Hilfe?",
      el: "Χρειάζεστε ακόμα βοήθεια;",
      es: "¿Necesitas más ayuda?",
      fi: "Tarvitsetko vielä apua?",
      fr: "Besoin d'aide supplémentaire ?",
      he: "עדיין צריכים עזרה?",
      hi: "अभी भी मदद चाहिए?",
      hu: "Még mindig segítségre van szüksége?",
      id: "Masih butuh bantuan?",
      it: "Hai ancora bisogno di aiuto?",
      ja: "まだお困りですか？",
      ko: "도움이 더 필요하신가요?",
      nl: "Nog hulp nodig?",
      no: "Trenger du fortsatt hjelp?",
      pl: "Nadal potrzebujesz pomocy?",
      pt: "Ainda precisa de ajuda?",
      ro: "Aveți nevoie de mai mult ajutor?",
      ru: "Нужна дополнительная помощь?",
      sk: "Stále potrebujete pomoc?",
      sv: "Behöver du mer hjälp?",
      th: "ยังต้องการความช่วยเหลือใช่ไหม",
      tr: "Hâlâ yardıma mı ihtiyacınız var?",
      uk: "Потрібна додаткова допомога?",
      vi: "Vẫn cần trợ giúp?",
      "zh-cn": "仍需要帮助？",
      "zh-tw": "仍需要協助？",
    },
    contact_text: {
      ar: "فريقنا هنا لمساعدتك. أرسل إلينا طلبًا وسنرد عليك.",
      bg: "Нашият екип е тук, за да помогне. Изпратете ни заявка и ще ви отговорим.",
      cs: "Náš tým vám rád pomůže. Pošlete nám požadavek a ozveme se vám.",
      da: "Vores team er klar til at hjælpe. Send os en anmodning, så vender vi tilbage.",
      de: "Unser Team hilft Ihnen gern. Senden Sie uns eine Anfrage, und wir melden uns bei Ihnen.",
      el: "Η ομάδα μας είναι εδώ για να βοηθήσει. Στείλτε μας ένα αίτημα και θα σας απαντήσουμε.",
      es: "Nuestro equipo está aquí para ayudarte. Envíanos una solicitud y te responderemos.",
      fi: "Tiimimme auttaa mielellään. Lähetä meille pyyntö, niin palaamme asiaan.",
      fr: "Notre équipe est là pour vous aider. Envoyez-nous une demande et nous vous répondrons.",
      he: "הצוות שלנו כאן כדי לעזור. שלחו לנו פנייה ונחזור אליכם.",
      hi: "हमारी टीम मदद के लिए यहाँ है। हमें अनुरोध भेजें और हम आपसे संपर्क करेंगे।",
      hu: "Csapatunk szívesen segít. Küldjön nekünk egy kérést, és válaszolunk.",
      id: "Tim kami siap membantu. Kirimkan permintaan dan kami akan membalasnya.",
      it: "Il nostro team è qui per aiutarti. Inviaci una richiesta e ti risponderemo.",
      ja: "サポートチームがお手伝いします。リクエストを送信していただければ、折り返しご連絡します。",
      ko: "저희 팀이 도와드리겠습니다. 요청을 보내 주시면 답변드리겠습니다.",
      nl: "Ons team helpt je graag. Stuur ons een aanvraag en we nemen contact met je op.",
      no: "Teamet vårt hjelper deg gjerne. Send oss en forespørsel, så tar vi kontakt.",
      pl: "Nasz zespół chętnie pomoże. Wyślij zgłoszenie, a odpowiemy.",
      pt: "Nossa equipe está aqui para ajudar. Envie uma solicitação e responderemos em breve.",
      ro: "Echipa noastră vă stă la dispoziție. Trimiteți-ne o solicitare și vă vom răspunde.",
      ru: "Наша команда готова помочь. Отправьте запрос, и мы вам ответим.",
      sk: "Náš tím vám rád pomôže. Pošlite nám požiadavku a ozveme sa vám.",
      sv: "Vårt team hjälper dig gärna. Skicka en förfrågan så återkommer vi.",
      th: "ทีมของเราพร้อมช่วยเหลือ ส่งคำขอถึงเราแล้วเราจะติดต่อกลับ",
      tr: "Ekibimiz yardıma hazır. Bize bir talep gönderin, size geri dönelim.",
      uk: "Наша команда готова допомогти. Надішліть запит, і ми вам відповімо.",
      vi: "Đội ngũ của chúng tôi luôn sẵn sàng hỗ trợ. Hãy gửi yêu cầu và chúng tôi sẽ phản hồi.",
      "zh-cn": "我们的团队随时为您提供帮助。提交请求，我们会尽快回复您。",
      "zh-tw": "我們的團隊隨時為您提供協助。提交請求，我們會盡快回覆您。",
    },
    dark_mode: {
      ar: "الوضع الداكن",
      bg: "Тъмен режим",
      cs: "Tmavý režim",
      da: "Mørk tilstand",
      de: "Dunkelmodus",
      el: "Σκοτεινή λειτουργία",
      es: "Modo oscuro",
      fi: "Tumma tila",
      fr: "Mode sombre",
      he: "מצב כהה",
      hi: "डार्क मोड",
      hu: "Sötét mód",
      id: "Mode gelap",
      it: "Modalità scura",
      ja: "ダークモード",
      ko: "다크 모드",
      nl: "Donkere modus",
      no: "Mørk modus",
      pl: "Tryb ciemny",
      pt: "Modo escuro",
      ro: "Mod întunecat",
      ru: "Тёмная тема",
      sk: "Tmavý režim",
      sv: "Mörkt läge",
      th: "โหมดมืด",
      tr: "Koyu mod",
      uk: "Темна тема",
      vi: "Chế độ tối",
      "zh-cn": "深色模式",
      "zh-tw": "深色模式",
    },
    close: {
      ar: "إغلاق",
      bg: "Затвори",
      cs: "Zavřít",
      da: "Luk",
      de: "Schließen",
      el: "Κλείσιμο",
      es: "Cerrar",
      fi: "Sulje",
      fr: "Fermer",
      he: "סגירה",
      hi: "बंद करें",
      hu: "Bezárás",
      id: "Tutup",
      it: "Chiudi",
      ja: "閉じる",
      ko: "닫기",
      nl: "Sluiten",
      no: "Lukk",
      pl: "Zamknij",
      pt: "Fechar",
      ro: "Închide",
      ru: "Закрыть",
      sk: "Zavrieť",
      sv: "Stäng",
      th: "ปิด",
      tr: "Kapat",
      uk: "Закрити",
      vi: "Đóng",
      "zh-cn": "关闭",
      "zh-tw": "關閉",
    },
    promoted_intro: {
      ar: "مقالات يوصي فريقنا بقراءتها أولًا.",
      bg: "Статии, които екипът ни препоръчва да прочетете първо.",
      cs: "Články, které vám náš tým doporučuje přečíst jako první.",
      da: "Artikler, som vores team anbefaler, at du læser først.",
      de: "Artikel, die Ihnen unser Team als Erstes empfiehlt.",
      el: "Άρθρα που η ομάδα μας προτείνει να διαβάσετε πρώτα.",
      es: "Artículos que nuestro equipo recomienda leer primero.",
      fi: "Artikkelit, jotka tiimimme suosittelee lukemaan ensin.",
      fr: "Les articles que notre équipe vous recommande de lire en premier.",
      he: "מאמרים שהצוות שלנו ממליץ לקרוא קודם.",
      hi: "वे लेख जिन्हें हमारी टीम सबसे पहले पढ़ने की सलाह देती है।",
      hu: "Cikkek, amelyeket csapatunk elsőként ajánl elolvasásra.",
      id: "Artikel yang direkomendasikan tim kami untuk dibaca lebih dulu.",
      it: "Gli articoli che il nostro team consiglia di leggere per primi.",
      ja: "まず読んでいただきたい、チームおすすめの記事です。",
      ko: "팀이 먼저 읽어 보시길 권하는 문서입니다.",
      nl: "Artikelen die ons team aanraadt om eerst te lezen.",
      no: "Artikler teamet vårt anbefaler at du leser først.",
      pl: "Artykuły, które nasz zespół poleca przeczytać w pierwszej kolejności.",
      pt: "Artigos que nossa equipe recomenda ler primeiro.",
      ro: "Articolele pe care echipa noastră vă recomandă să le citiți mai întâi.",
      ru: "Статьи, которые наша команда рекомендует прочитать в первую очередь.",
      sk: "Články, ktoré vám náš tím odporúča prečítať ako prvé.",
      sv: "Artiklar som vårt team rekommenderar att du läser först.",
      th: "บทความที่ทีมของเราแนะนำให้อ่านก่อน",
      tr: "Ekibimizin önce okumanızı önerdiği makaleler.",
      uk: "Статті, які наша команда радить прочитати насамперед.",
      vi: "Những bài viết nhóm chúng tôi khuyên bạn nên đọc trước.",
      "zh-cn": "我们团队推荐您优先阅读的文章。",
      "zh-tw": "我們團隊推薦您優先閱讀的文章。",
    },
    all_categories: {
      ar: "الكل",
      bg: "Всички",
      cs: "Vše",
      da: "Alle",
      de: "Alle",
      el: "Όλα",
      es: "Todos",
      fi: "Kaikki",
      fr: "Tous",
      he: "הכול",
      hi: "सभी",
      hu: "Mind",
      id: "Semua",
      it: "Tutti",
      ja: "すべて",
      ko: "전체",
      nl: "Alle",
      no: "Alle",
      pl: "Wszystkie",
      pt: "Todos",
      ro: "Toate",
      ru: "Все",
      sk: "Všetky",
      sv: "Alla",
      th: "ทั้งหมด",
      tr: "Tümü",
      uk: "Усі",
      vi: "Tất cả",
      "zh-cn": "全部",
      "zh-tw": "全部",
    },
    filter_by_category: {
      ar: "التصفية حسب الفئة",
      bg: "Филтриране по категория",
      cs: "Filtrovat podle kategorie",
      da: "Filtrér efter kategori",
      de: "Nach Kategorie filtern",
      el: "Φιλτράρισμα ανά κατηγορία",
      es: "Filtrar por categoría",
      fi: "Suodata luokan mukaan",
      fr: "Filtrer par catégorie",
      he: "סינון לפי קטגוריה",
      hi: "श्रेणी के अनुसार फ़िल्टर करें",
      hu: "Szűrés kategória szerint",
      id: "Filter menurut kategori",
      it: "Filtra per categoria",
      ja: "カテゴリで絞り込む",
      ko: "카테고리별 필터",
      nl: "Filteren op categorie",
      no: "Filtrer etter kategori",
      pl: "Filtruj według kategorii",
      pt: "Filtrar por categoria",
      ro: "Filtrează după categorie",
      ru: "Фильтр по категориям",
      sk: "Filtrovať podľa kategórie",
      sv: "Filtrera efter kategori",
      th: "กรองตามหมวดหมู่",
      tr: "Kategoriye göre filtrele",
      uk: "Фільтр за категорією",
      vi: "Lọc theo danh mục",
      "zh-cn": "按类别筛选",
      "zh-tw": "依類別篩選",
    },
    guides_count: {
      ar: "عرض {shown} من {total}",
      bg: "Показани {shown} от {total}",
      cs: "Zobrazeno {shown} z {total}",
      da: "Viser {shown} af {total}",
      de: "{shown} von {total} angezeigt",
      el: "Εμφανίζονται {shown} από {total}",
      es: "Mostrando {shown} de {total}",
      fi: "Näytetään {shown}/{total}",
      fr: "Affichage : {shown} sur {total}",
      he: "מוצגים {shown} מתוך {total}",
      hi: "{total} में से {shown} दिखाए जा रहे हैं",
      hu: "{shown}/{total} megjelenítve",
      id: "Menampilkan {shown} dari {total}",
      it: "{shown} di {total} visualizzati",
      ja: "{total} 件中 {shown} 件を表示",
      ko: "{total}개 중 {shown}개 표시",
      nl: "{shown} van {total} weergegeven",
      no: "Viser {shown} av {total}",
      pl: "Wyświetlono {shown} z {total}",
      pt: "Mostrando {shown} de {total}",
      ro: "Se afișează {shown} din {total}",
      ru: "Показано {shown} из {total}",
      sk: "Zobrazené {shown} z {total}",
      sv: "Visar {shown} av {total}",
      th: "แสดง {shown} จาก {total}",
      tr: "{total} içinden {shown} gösteriliyor",
      uk: "Показано {shown} з {total}",
      vi: "Hiển thị {shown}/{total}",
      "zh-cn": "显示 {shown} / {total}",
      "zh-tw": "顯示 {shown} / {total}",
    },
    faq_title: {
      ar: "الأسئلة الشائعة",
      bg: "Често задавани въпроси",
      cs: "Časté dotazy",
      da: "Ofte stillede spørgsmål",
      de: "Häufig gestellte Fragen",
      el: "Συχνές ερωτήσεις",
      es: "Preguntas frecuentes",
      fi: "Usein kysytyt kysymykset",
      fr: "Questions fréquentes",
      he: "שאלות נפוצות",
      hi: "अक्सर पूछे जाने वाले प्रश्न",
      hu: "Gyakori kérdések",
      id: "Pertanyaan umum",
      it: "Domande frequenti",
      ja: "よくある質問",
      ko: "자주 묻는 질문",
      nl: "Veelgestelde vragen",
      no: "Ofte stilte spørsmål",
      pl: "Często zadawane pytania",
      pt: "Perguntas frequentes",
      ro: "Întrebări frecvente",
      ru: "Часто задаваемые вопросы",
      sk: "Často kladené otázky",
      sv: "Vanliga frågor",
      th: "คำถามที่พบบ่อย",
      tr: "Sık sorulan sorular",
      uk: "Поширені запитання",
      vi: "Câu hỏi thường gặp",
      "zh-cn": "常见问题",
      "zh-tw": "常見問題",
    },
    theme_by: {
      ar: "القالب من تصميم",
      bg: "Тема от",
      cs: "Autor motivu:",
      da: "Tema af",
      de: "Theme von",
      el: "Θέμα από",
      es: "Tema de",
      fi: "Teeman tekijä:",
      fr: "Thème par",
      he: "ערכת נושא מאת",
      hi: "थीम निर्माता:",
      hu: "Téma készítője:",
      id: "Tema oleh",
      it: "Tema di",
      ja: "テーマ制作:",
      ko: "테마 제작:",
      nl: "Thema door",
      no: "Tema av",
      pl: "Autor motywu:",
      pt: "Tema por",
      ro: "Temă de",
      ru: "Автор темы:",
      sk: "Autor témy:",
      sv: "Tema av",
      th: "ธีมโดย",
      tr: "Tema tasarımı:",
      uk: "Автор теми:",
      vi: "Giao diện bởi",
      "zh-cn": "主题设计：",
      "zh-tw": "佈景主題設計：",
    },
    recent_intro: {
      ar: "أحدث التحديثات والنقاشات.",
      bg: "Най-новите промени и разговори.",
      cs: "Nejnovější změny a diskuse.",
      da: "De seneste opdateringer og samtaler.",
      de: "Die neuesten Änderungen und Diskussionen.",
      el: "Οι πιο πρόσφατες ενημερώσεις και συζητήσεις.",
      es: "Las últimas novedades y conversaciones.",
      fi: "Uusimmat päivitykset ja keskustelut.",
      fr: "Les dernières mises à jour et discussions.",
      he: "העדכונים והדיונים האחרונים.",
      hi: "ताज़ा अपडेट और बातचीत।",
      hu: "A legfrissebb változások és beszélgetések.",
      id: "Pembaruan dan percakapan terbaru.",
      it: "Gli ultimi aggiornamenti e le ultime discussioni.",
      ja: "最新の更新とディスカッションです。",
      ko: "최신 업데이트와 토론입니다.",
      nl: "De nieuwste updates en gesprekken.",
      no: "De nyeste oppdateringene og samtalene.",
      pl: "Najnowsze zmiany i dyskusje.",
      pt: "As atualizações e conversas mais recentes.",
      ro: "Cele mai noi actualizări și discuții.",
      ru: "Последние обновления и обсуждения.",
      sk: "Najnovšie zmeny a diskusie.",
      sv: "De senaste uppdateringarna och samtalen.",
      th: "อัปเดตและการสนทนาล่าสุด",
      tr: "En son güncellemeler ve tartışmalar.",
      uk: "Останні оновлення та обговорення.",
      vi: "Các cập nhật và thảo luận mới nhất.",
      "zh-cn": "最新的更新和讨论。",
      "zh-tw": "最新的更新與討論。",
    },
    faq_intro: {
      ar: "إجابات سريعة عن أكثر الأسئلة التي تصلنا.",
      bg: "Бързи отговори на въпросите, които чуваме най-често.",
      cs: "Rychlé odpovědi na otázky, které slýcháme nejčastěji.",
      da: "Hurtige svar på de spørgsmål, vi oftest får.",
      de: "Schnelle Antworten auf die Fragen, die wir am häufigsten hören.",
      el: "Γρήγορες απαντήσεις στις ερωτήσεις που ακούμε συχνότερα.",
      es: "Respuestas rápidas a las preguntas que más recibimos.",
      fi: "Nopeat vastaukset kysymyksiin, joita kuulemme useimmin.",
      fr: "Des réponses rapides aux questions qu’on nous pose le plus.",
      he: "תשובות מהירות לשאלות שאנחנו שומעים הכי הרבה.",
      hi: "उन सवालों के झटपट जवाब जो हमसे सबसे ज़्यादा पूछे जाते हैं।",
      hu: "Gyors válaszok a leggyakrabban feltett kérdésekre.",
      id: "Jawaban cepat untuk pertanyaan yang paling sering kami terima.",
      it: "Risposte rapide alle domande che riceviamo più spesso.",
      ja: "よく寄せられる質問への簡単な回答です。",
      ko: "자주 받는 질문에 대한 빠른 답변입니다.",
      nl: "Snelle antwoorden op de vragen die we het vaakst krijgen.",
      no: "Raske svar på spørsmålene vi får oftest.",
      pl: "Szybkie odpowiedzi na najczęściej zadawane nam pytania.",
      pt: "Respostas rápidas às perguntas que mais recebemos.",
      ro: "Răspunsuri rapide la întrebările pe care le primim cel mai des.",
      ru: "Короткие ответы на вопросы, которые нам задают чаще всего.",
      sk: "Rýchle odpovede na otázky, ktoré počúvame najčastejšie.",
      sv: "Snabba svar på de frågor vi får oftast.",
      th: "คำตอบสั้นๆ สำหรับคำถามที่เราได้รับบ่อยที่สุด",
      tr: "En sık aldığımız sorulara kısa yanıtlar.",
      uk: "Швидкі відповіді на запитання, які ми чуємо найчастіше.",
      vi: "Câu trả lời nhanh cho những câu hỏi chúng tôi nhận được nhiều nhất.",
      "zh-cn": "快速解答我们最常收到的问题。",
      "zh-tw": "快速解答我們最常收到的問題。",
    },
    expand_all: {
      ar: "توسيع الكل",
      bg: "Разгъване на всички",
      cs: "Rozbalit vše",
      da: "Udvid alle",
      de: "Alle aufklappen",
      el: "Ανάπτυξη όλων",
      es: "Expandir todo",
      fi: "Laajenna kaikki",
      fr: "Tout déplier",
      he: "הרחבת הכול",
      hi: "सभी खोलें",
      hu: "Összes kibontása",
      id: "Buka semua",
      it: "Espandi tutto",
      ja: "すべて展開",
      ko: "모두 펼치기",
      nl: "Alles uitklappen",
      no: "Vis alle",
      pl: "Rozwiń wszystko",
      pt: "Expandir tudo",
      ro: "Extinde tot",
      ru: "Развернуть все",
      sk: "Rozbaliť všetko",
      sv: "Visa alla",
      th: "ขยายทั้งหมด",
      tr: "Tümünü genişlet",
      uk: "Розгорнути все",
      vi: "Mở rộng tất cả",
      "zh-cn": "全部展开",
      "zh-tw": "全部展開",
    },
    collapse_all: {
      ar: "طيّ الكل",
      bg: "Свиване на всички",
      cs: "Sbalit vše",
      da: "Skjul alle",
      de: "Alle zuklappen",
      el: "Σύμπτυξη όλων",
      es: "Contraer todo",
      fi: "Tiivistä kaikki",
      fr: "Tout replier",
      he: "כיווץ הכול",
      hi: "सभी बंद करें",
      hu: "Összes összecsukása",
      id: "Tutup semua",
      it: "Comprimi tutto",
      ja: "すべて折りたたむ",
      ko: "모두 접기",
      nl: "Alles inklappen",
      no: "Skjul alle",
      pl: "Zwiń wszystko",
      pt: "Recolher tudo",
      ro: "Restrânge tot",
      ru: "Свернуть все",
      sk: "Zbaliť všetko",
      sv: "Dölj alla",
      th: "ยุบทั้งหมด",
      tr: "Tümünü daralt",
      uk: "Згорнути все",
      vi: "Thu gọn tất cả",
      "zh-cn": "全部收起",
      "zh-tw": "全部收合",
    },
    filter_by_topic: {
      ar: "التصفية حسب الموضوع",
      bg: "Филтриране по тема",
      cs: "Filtrovat podle tématu",
      da: "Filtrér efter emne",
      de: "Nach Thema filtern",
      el: "Φιλτράρισμα ανά θέμα",
      es: "Filtrar por tema",
      fi: "Suodata aiheen mukaan",
      fr: "Filtrer par sujet",
      he: "סינון לפי נושא",
      hi: "विषय के अनुसार फ़िल्टर करें",
      hu: "Szűrés téma szerint",
      id: "Filter menurut topik",
      it: "Filtra per argomento",
      ja: "トピックで絞り込む",
      ko: "주제별 필터",
      nl: "Filteren op onderwerp",
      no: "Filtrer etter emne",
      pl: "Filtruj według tematu",
      pt: "Filtrar por tópico",
      ro: "Filtrează după subiect",
      ru: "Фильтр по темам",
      sk: "Filtrovať podľa témy",
      sv: "Filtrera efter ämne",
      th: "กรองตามหัวข้อ",
      tr: "Konuya göre filtrele",
      uk: "Фільтр за темою",
      vi: "Lọc theo chủ đề",
      "zh-cn": "按主题筛选",
      "zh-tw": "依主題篩選",
    },
  };

  // Article page phrases
  Object.assign(STRINGS, {
    on_this_page: {
      ar: "في هذه الصفحة",
      bg: "На тази страница",
      cs: "Na této stránce",
      da: "På denne side",
      de: "Auf dieser Seite",
      el: "Σε αυτή τη σελίδα",
      es: "En esta página",
      fi: "Tällä sivulla",
      fr: "Sur cette page",
      he: "בעמוד זה",
      hi: "इस पेज पर",
      hu: "Ezen az oldalon",
      id: "Di halaman ini",
      it: "In questa pagina",
      ja: "このページの内容",
      ko: "이 페이지의 내용",
      nl: "Op deze pagina",
      no: "På denne siden",
      pl: "Na tej stronie",
      pt: "Nesta página",
      ro: "Pe această pagină",
      ru: "На этой странице",
      sk: "Na tejto stránke",
      sv: "På den här sidan",
      th: "ในหน้านี้",
      tr: "Bu sayfada",
      uk: "На цій сторінці",
      vi: "Trên trang này",
      "zh-cn": "本页内容",
      "zh-tw": "本頁內容",
    },
    min_read: {
      ar: "{n} دقائق قراءة",
      bg: "{n} мин четене",
      cs: "{n} min čtení",
      da: "{n} min. læsning",
      de: "{n} Min. Lesezeit",
      el: "{n} λεπτά ανάγνωσης",
      es: "{n} min de lectura",
      fi: "{n} min lukuaika",
      fr: "{n} min de lecture",
      he: "{n} דקות קריאה",
      hi: "{n} मिनट में पढ़ें",
      hu: "{n} perc olvasás",
      id: "{n} menit baca",
      it: "{n} min di lettura",
      ja: "{n} 分で読めます",
      ko: "{n}분 소요",
      nl: "{n} min lezen",
      no: "{n} min lesing",
      pl: "{n} min czytania",
      pt: "{n} min de leitura",
      ro: "{n} min de citit",
      ru: "{n} мин чтения",
      sk: "{n} min čítania",
      sv: "{n} min läsning",
      th: "อ่าน {n} นาที",
      tr: "{n} dk okuma",
      uk: "{n} хв читання",
      vi: "{n} phút đọc",
      "zh-cn": "阅读需 {n} 分钟",
      "zh-tw": "閱讀需 {n} 分鐘",
    },
    copy: {
      ar: "نسخ",
      bg: "Копирай",
      cs: "Kopírovat",
      da: "Kopiér",
      de: "Kopieren",
      el: "Αντιγραφή",
      es: "Copiar",
      fi: "Kopioi",
      fr: "Copier",
      he: "העתקה",
      hi: "कॉपी करें",
      hu: "Másolás",
      id: "Salin",
      it: "Copia",
      ja: "コピー",
      ko: "복사",
      nl: "Kopiëren",
      no: "Kopier",
      pl: "Kopiuj",
      pt: "Copiar",
      ro: "Copiază",
      ru: "Копировать",
      sk: "Kopírovať",
      sv: "Kopiera",
      th: "คัดลอก",
      tr: "Kopyala",
      uk: "Копіювати",
      vi: "Sao chép",
      "zh-cn": "复制",
      "zh-tw": "複製",
    },
    copied: {
      ar: "تم النسخ",
      bg: "Копирано",
      cs: "Zkopírováno",
      da: "Kopieret",
      de: "Kopiert",
      el: "Αντιγράφηκε",
      es: "Copiado",
      fi: "Kopioitu",
      fr: "Copié",
      he: "הועתק",
      hi: "कॉपी किया गया",
      hu: "Másolva",
      id: "Disalin",
      it: "Copiato",
      ja: "コピーしました",
      ko: "복사됨",
      nl: "Gekopieerd",
      no: "Kopiert",
      pl: "Skopiowano",
      pt: "Copiado",
      ro: "Copiat",
      ru: "Скопировано",
      sk: "Skopírované",
      sv: "Kopierat",
      th: "คัดลอกแล้ว",
      tr: "Kopyalandı",
      uk: "Скопійовано",
      vi: "Đã sao chép",
      "zh-cn": "已复制",
      "zh-tw": "已複製",
    },
    copy_link: {
      ar: "نسخ الرابط",
      bg: "Копирай връзката",
      cs: "Kopírovat odkaz",
      da: "Kopiér link",
      de: "Link kopieren",
      el: "Αντιγραφή συνδέσμου",
      es: "Copiar enlace",
      fi: "Kopioi linkki",
      fr: "Copier le lien",
      he: "העתקת קישור",
      hi: "लिंक कॉपी करें",
      hu: "Hivatkozás másolása",
      id: "Salin tautan",
      it: "Copia link",
      ja: "リンクをコピー",
      ko: "링크 복사",
      nl: "Link kopiëren",
      no: "Kopier lenke",
      pl: "Kopiuj link",
      pt: "Copiar link",
      ro: "Copiază linkul",
      ru: "Копировать ссылку",
      sk: "Kopírovať odkaz",
      sv: "Kopiera länk",
      th: "คัดลอกลิงก์",
      tr: "Bağlantıyı kopyala",
      uk: "Копіювати посилання",
      vi: "Sao chép liên kết",
      "zh-cn": "复制链接",
      "zh-tw": "複製連結",
    },
    link_copied: {
      ar: "تم نسخ الرابط",
      bg: "Връзката е копирана",
      cs: "Odkaz zkopírován",
      da: "Link kopieret",
      de: "Link kopiert",
      el: "Ο σύνδεσμος αντιγράφηκε",
      es: "Enlace copiado",
      fi: "Linkki kopioitu",
      fr: "Lien copié",
      he: "הקישור הועתק",
      hi: "लिंक कॉपी हो गया",
      hu: "Hivatkozás másolva",
      id: "Tautan disalin",
      it: "Link copiato",
      ja: "リンクをコピーしました",
      ko: "링크가 복사되었습니다",
      nl: "Link gekopieerd",
      no: "Lenke kopiert",
      pl: "Link skopiowany",
      pt: "Link copiado",
      ro: "Link copiat",
      ru: "Ссылка скопирована",
      sk: "Odkaz skopírovaný",
      sv: "Länken har kopierats",
      th: "คัดลอกลิงก์แล้ว",
      tr: "Bağlantı kopyalandı",
      uk: "Посилання скопійовано",
      vi: "Đã sao chép liên kết",
      "zh-cn": "链接已复制",
      "zh-tw": "連結已複製",
    },
  });

  // Default hero line and search placeholder. The placeholder lists English
  // too, because Zendesk's own default is the shorter "Search".
  Object.assign(STRINGS, {
    hero_lead: {
      ar: "إجابات عن الأسئلة الشائعة، وأدلة ونصائح من فريقنا.",
      bg: "Отговори на често задавани въпроси, ръководства и съвети от нашия екип.",
      cs: "Odpovědi na časté dotazy, návody a tipy od našeho týmu.",
      da: "Svar på almindelige spørgsmål, vejledninger og tips fra vores team.",
      de: "Antworten auf häufige Fragen, Anleitungen und Tipps von unserem Team.",
      el: "Απαντήσεις σε συχνές ερωτήσεις, οδηγοί και συμβουλές από την ομάδα μας.",
      es: "Respuestas a preguntas frecuentes, guías y consejos de nuestro equipo.",
      fi: "Vastauksia yleisiin kysymyksiin, ohjeita ja vinkkejä tiimiltämme.",
      fr: "Réponses aux questions fréquentes, guides et conseils de notre équipe.",
      he: "תשובות לשאלות נפוצות, מדריכים וטיפים מהצוות שלנו.",
      hi: "आम सवालों के जवाब, गाइड और हमारी टीम के सुझाव।",
      hu: "Válaszok a gyakori kérdésekre, útmutatók és tippek csapatunktól.",
      id: "Jawaban atas pertanyaan umum, panduan, dan tips dari tim kami.",
      it: "Risposte alle domande frequenti, guide e consigli dal nostro team.",
      ja: "よくある質問への回答、ガイド、チームからのヒントをご覧いただけます。",
      ko: "자주 묻는 질문에 대한 답변, 가이드, 팀의 팁을 확인하세요.",
      nl: "Antwoorden op veelgestelde vragen, handleidingen en tips van ons team.",
      no: "Svar på vanlige spørsmål, veiledninger og tips fra teamet vårt.",
      pl: "Odpowiedzi na częste pytania, poradniki i wskazówki od naszego zespołu.",
      pt: "Respostas para perguntas frequentes, guias e dicas da nossa equipe.",
      ro: "Răspunsuri la întrebări frecvente, ghiduri și sfaturi de la echipa noastră.",
      ru: "Ответы на частые вопросы, руководства и советы от нашей команды.",
      sk: "Odpovede na časté otázky, návody a tipy od nášho tímu.",
      sv: "Svar på vanliga frågor, guider och tips från vårt team.",
      th: "คำตอบสำหรับคำถามที่พบบ่อย คู่มือ และเคล็ดลับจากทีมของเรา",
      tr: "Sık sorulan soruların yanıtları, rehberler ve ekibimizden ipuçları.",
      uk: "Відповіді на поширені запитання, посібники та поради від нашої команди.",
      vi: "Câu trả lời cho các câu hỏi thường gặp, hướng dẫn và mẹo từ đội ngũ của chúng tôi.",
      "zh-cn": "常见问题解答、指南以及我们团队的实用技巧。",
      "zh-tw": "常見問題解答、指南以及我們團隊的實用技巧。",
    },
    filter_results: {
      ar: "تصفية النتائج",
      bg: "Филтриране на резултатите",
      cs: "Filtrovat výsledky",
      da: "Filtrér resultater",
      de: "Ergebnisse filtern",
      el: "Φιλτράρισμα αποτελεσμάτων",
      es: "Filtrar resultados",
      fi: "Suodata tuloksia",
      fr: "Filtrer les résultats",
      he: "סינון תוצאות",
      hi: "परिणाम फ़िल्टर करें",
      hu: "Találatok szűrése",
      id: "Filter hasil",
      it: "Filtra i risultati",
      ja: "結果を絞り込む",
      ko: "결과 필터",
      nl: "Resultaten filteren",
      no: "Filtrer resultater",
      pl: "Filtruj wyniki",
      pt: "Filtrar resultados",
      ro: "Filtrați rezultatele",
      ru: "Фильтр результатов",
      sk: "Filtrovať výsledky",
      sv: "Filtrera resultat",
      th: "กรองผลลัพธ์",
      tr: "Sonuçları filtrele",
      uk: "Фільтрувати результати",
      vi: "Lọc kết quả",
      "zh-cn": "筛选结果",
      "zh-tw": "篩選結果",
    },
    no_results_tips: {
      ar: "تحقق من الإملاء، أو جرّب كلمات أقل أو أكثر عمومية.",
      bg: "Проверете правописа или опитайте с по-малко или по-общи думи.",
      cs: "Zkontrolujte pravopis nebo zkuste méně slov či obecnější výrazy.",
      da: "Tjek stavningen, eller prøv med færre eller mere generelle ord.",
      de: "Prüfen Sie die Schreibweise oder versuchen Sie es mit weniger oder allgemeineren Begriffen.",
      el: "Ελέγξτε την ορθογραφία ή δοκιμάστε λιγότερες ή πιο γενικές λέξεις.",
      es: "Revisa la ortografía o prueba con menos palabras o más generales.",
      fi: "Tarkista kirjoitusasu tai kokeile vähemmän tai yleisempiä sanoja.",
      fr: "Vérifiez l'orthographe, ou essayez avec moins de mots ou des mots plus généraux.",
      he: "בדקו את האיות, או נסו מילים מעטות או כלליות יותר.",
      hi: "वर्तनी जाँचें, या कम या अधिक सामान्य शब्द आज़माएँ।",
      hu: "Ellenőrizze a helyesírást, vagy próbáljon kevesebb vagy általánosabb szót.",
      id: "Periksa ejaan, atau coba kata yang lebih sedikit atau lebih umum.",
      it: "Controlla l'ortografia o prova con meno parole o termini più generici.",
      ja: "スペルを確認するか、キーワードを減らすか、より一般的な言葉でお試しください。",
      ko: "맞춤법을 확인하거나 더 적거나 일반적인 단어로 검색해 보세요.",
      nl: "Controleer de spelling, of probeer minder of algemenere woorden.",
      no: "Sjekk stavemåten, eller prøv færre eller mer generelle ord.",
      pl: "Sprawdź pisownię lub spróbuj mniej słów albo bardziej ogólnych.",
      pt: "Verifique a ortografia ou tente usar menos palavras ou termos mais gerais.",
      ro: "Verificați ortografia sau încercați mai puține cuvinte ori cuvinte mai generale.",
      ru: "Проверьте написание или попробуйте меньше слов или более общие слова.",
      sk: "Skontrolujte pravopis alebo skúste menej slov či všeobecnejšie výrazy.",
      sv: "Kontrollera stavningen, eller prova färre eller mer allmänna ord.",
      th: "ตรวจสอบการสะกด หรือลองใช้คำที่น้อยลงหรือกว้างขึ้น",
      tr: "Yazımı kontrol edin veya daha az ya da daha genel kelimeler deneyin.",
      uk: "Перевірте написання або спробуйте менше слів чи загальніші слова.",
      vi: "Kiểm tra chính tả, hoặc thử dùng ít từ hơn hay từ chung hơn.",
      "zh-cn": "请检查拼写，或尝试使用更少或更通用的词语。",
      "zh-tw": "請檢查拼字，或嘗試使用更少或更通用的字詞。",
    },
    search_for_answers: {
      en: "Search for answers",
      ar: "ابحث عن إجابات",
      bg: "Търсете отговори",
      cs: "Hledat odpovědi",
      da: "Søg efter svar",
      de: "Nach Antworten suchen",
      el: "Αναζητήστε απαντήσεις",
      es: "Buscar respuestas",
      fi: "Etsi vastauksia",
      fr: "Rechercher des réponses",
      he: "חיפוש תשובות",
      hi: "उत्तर खोजें",
      hu: "Válaszok keresése",
      id: "Cari jawaban",
      it: "Cerca risposte",
      ja: "答えを検索",
      ko: "답변 검색",
      nl: "Zoek naar antwoorden",
      no: "Søk etter svar",
      pl: "Szukaj odpowiedzi",
      pt: "Pesquisar respostas",
      ro: "Căutați răspunsuri",
      ru: "Найти ответы",
      sk: "Hľadať odpovede",
      sv: "Sök efter svar",
      th: "ค้นหาคำตอบ",
      tr: "Yanıt arayın",
      uk: "Шукати відповіді",
      vi: "Tìm câu trả lời",
      "zh-cn": "搜索答案",
      "zh-tw": "搜尋答案",
    },
  });

  // Request page
  Object.assign(STRINGS, {
    request_lead: {
      ar: "أخبرنا بما يحدث وسنعود إليك.",
      bg: "Разкажете ни какво се случва и ще се свържем с вас.",
      cs: "Napište nám, co se děje, a ozveme se vám.",
      da: "Fortæl os, hvad der sker, så vender vi tilbage.",
      de: "Schildern Sie uns Ihr Anliegen, und wir melden uns bei Ihnen.",
      el: "Πείτε μας τι συμβαίνει και θα επικοινωνήσουμε μαζί σας.",
      es: "Cuéntanos qué ocurre y te responderemos.",
      fi: "Kerro meille, mitä on tapahtunut, niin palaamme asiaan.",
      fr: "Dites-nous ce qui se passe et nous reviendrons vers vous.",
      he: "ספרו לנו מה קורה ונחזור אליכם.",
      hi: "हमें बताएँ कि क्या हो रहा है, हम आपसे संपर्क करेंगे।",
      hu: "Írja le, mi történt, és jelentkezünk.",
      id: "Ceritakan apa yang terjadi dan kami akan menghubungi Anda.",
      it: "Raccontaci cosa succede e ti risponderemo.",
      ja: "状況をお知らせください。担当者よりご連絡します。",
      ko: "어떤 상황인지 알려 주시면 연락드리겠습니다.",
      nl: "Vertel ons wat er aan de hand is, dan nemen we contact met je op.",
      no: "Fortell oss hva som skjer, så tar vi kontakt.",
      pl: "Opisz, co się dzieje, a odezwiemy się.",
      pt: "Conte o que está acontecendo e retornaremos.",
      ro: "Spuneți-ne ce se întâmplă și vă vom răspunde.",
      ru: "Расскажите, что случилось, и мы с вами свяжемся.",
      sk: "Napíšte nám, čo sa deje, a ozveme sa vám.",
      sv: "Berätta vad som har hänt så återkommer vi.",
      th: "บอกเราว่าเกิดอะไรขึ้น แล้วเราจะติดต่อกลับ",
      tr: "Neler olduğunu anlatın, size geri dönelim.",
      uk: "Розкажіть, що сталося, і ми з вами зв'яжемося.",
      vi: "Hãy cho chúng tôi biết chuyện gì đang xảy ra, chúng tôi sẽ phản hồi bạn.",
      "zh-cn": "告诉我们发生了什么，我们会尽快回复您。",
      "zh-tw": "告訴我們發生了什麼事，我們會盡快回覆您。",
    },
    before_you_send: {
      ar: "قبل الإرسال",
      bg: "Преди да изпратите",
      cs: "Než odešlete",
      da: "Før du sender",
      de: "Bevor Sie senden",
      el: "Πριν από την αποστολή",
      es: "Antes de enviar",
      fi: "Ennen lähettämistä",
      fr: "Avant d'envoyer",
      he: "לפני השליחה",
      hi: "भेजने से पहले",
      hu: "Küldés előtt",
      id: "Sebelum mengirim",
      it: "Prima di inviare",
      ja: "送信する前に",
      ko: "보내기 전에",
      nl: "Voordat je verstuurt",
      no: "Før du sender",
      pl: "Zanim wyślesz",
      pt: "Antes de enviar",
      ro: "Înainte de trimitere",
      ru: "Перед отправкой",
      sk: "Pred odoslaním",
      sv: "Innan du skickar",
      th: "ก่อนส่ง",
      tr: "Göndermeden önce",
      uk: "Перед надсиланням",
      vi: "Trước khi gửi",
      "zh-cn": "发送之前",
      "zh-tw": "傳送之前",
    },
    tip_describe: {
      ar: "اذكر ما حدث وما كنت تتوقعه بدلاً من ذلك.",
      bg: "Опишете какво се случи и какво очаквахте вместо това.",
      cs: "Popište, co se stalo a co jste místo toho očekávali.",
      da: "Fortæl, hvad der skete, og hvad du forventede i stedet.",
      de: "Beschreiben Sie, was passiert ist und was Sie stattdessen erwartet haben.",
      el: "Πείτε τι συνέβη και τι περιμένατε αντί γι' αυτό.",
      es: "Explica qué pasó y qué esperabas que pasara.",
      fi: "Kerro, mitä tapahtui ja mitä odotit tapahtuvan.",
      fr: "Indiquez ce qui s'est passé et ce que vous attendiez.",
      he: "ספרו מה קרה ומה ציפיתם שיקרה.",
      hi: "बताएँ कि क्या हुआ और आप इसके बजाय क्या उम्मीद कर रहे थे।",
      hu: "Írja le, mi történt, és mire számított helyette.",
      id: "Jelaskan apa yang terjadi dan apa yang Anda harapkan.",
      it: "Spiega cosa è successo e cosa ti aspettavi.",
      ja: "何が起きたか、本来どうなるはずだったかをお書きください。",
      ko: "무슨 일이 있었는지, 원래 어떻게 되기를 기대했는지 알려 주세요.",
      nl: "Beschrijf wat er gebeurde en wat je in plaats daarvan verwachtte.",
      no: "Fortell hva som skjedde, og hva du forventet i stedet.",
      pl: "Opisz, co się stało i czego oczekiwano.",
      pt: "Diga o que aconteceu e o que você esperava.",
      ro: "Spuneți ce s-a întâmplat și ce vă așteptați să se întâmple.",
      ru: "Опишите, что произошло и чего вы ожидали.",
      sk: "Opíšte, čo sa stalo a čo ste namiesto toho očakávali.",
      sv: "Berätta vad som hände och vad du förväntade dig.",
      th: "บอกว่าเกิดอะไรขึ้นและคุณคาดหวังอะไร",
      tr: "Ne olduğunu ve bunun yerine ne beklediğinizi yazın.",
      uk: "Опишіть, що сталося і чого ви очікували.",
      vi: "Cho biết điều gì đã xảy ra và bạn mong đợi điều gì.",
      "zh-cn": "说明发生了什么，以及您原本的预期。",
      "zh-tw": "說明發生了什麼事，以及您原本的預期。",
    },
    tip_attach: {
      ar: "تساعدنا لقطات الشاشة والملفات على إيجاد المشكلة بشكل أسرع.",
      bg: "Екранни снимки и файлове ни помагат да открием проблема по-бързо.",
      cs: "Snímky obrazovky a soubory nám pomohou najít problém rychleji.",
      da: "Skærmbilleder og filer hjælper os med at finde problemet hurtigere.",
      de: "Screenshots und Dateien helfen uns, das Problem schneller zu finden.",
      el: "Τα στιγμιότυπα οθόνης και τα αρχεία μάς βοηθούν να βρούμε το πρόβλημα πιο γρήγορα.",
      es: "Las capturas de pantalla y los archivos nos ayudan a encontrar el problema más rápido.",
      fi: "Kuvakaappaukset ja tiedostot auttavat meitä löytämään ongelman nopeammin.",
      fr: "Les captures d'écran et les fichiers nous aident à trouver le problème plus vite.",
      he: "צילומי מסך וקבצים עוזרים לנו למצוא את הבעיה מהר יותר.",
      hi: "स्क्रीनशॉट और फ़ाइलें हमें समस्या जल्दी ढूँढने में मदद करती हैं।",
      hu: "A képernyőképek és fájlok segítenek gyorsabban megtalálni a hibát.",
      id: "Tangkapan layar dan file membantu kami menemukan masalah lebih cepat.",
      it: "Screenshot e file ci aiutano a trovare il problema più in fretta.",
      ja: "スクリーンショットやファイルがあると、問題を早く特定できます。",
      ko: "스크린샷과 파일이 있으면 문제를 더 빨리 찾을 수 있습니다.",
      nl: "Screenshots en bestanden helpen ons het probleem sneller te vinden.",
      no: "Skjermbilder og filer hjelper oss å finne problemet raskere.",
      pl: "Zrzuty ekranu i pliki pomagają nam szybciej znaleźć problem.",
      pt: "Capturas de tela e arquivos nos ajudam a encontrar o problema mais rápido.",
      ro: "Capturile de ecran și fișierele ne ajută să găsim problema mai repede.",
      ru: "Снимки экрана и файлы помогают нам быстрее найти проблему.",
      sk: "Snímky obrazovky a súbory nám pomôžu nájsť problém rýchlejšie.",
      sv: "Skärmbilder och filer hjälper oss att hitta problemet snabbare.",
      th: "ภาพหน้าจอและไฟล์ช่วยให้เราพบปัญหาได้เร็วขึ้น",
      tr: "Ekran görüntüleri ve dosyalar sorunu daha hızlı bulmamıza yardımcı olur.",
      uk: "Знімки екрана та файли допомагають нам швидше знайти проблему.",
      vi: "Ảnh chụp màn hình và tệp giúp chúng tôi tìm ra vấn đề nhanh hơn.",
      "zh-cn": "截图和文件能帮助我们更快找到问题。",
      "zh-tw": "螢幕截圖和檔案能幫助我們更快找到問題。",
    },
    tip_one_request: {
      ar: "طلب واحد لكل مشكلة يسرّع المعالجة.",
      bg: "Една заявка за всеки проблем ускорява нещата.",
      cs: "Jeden požadavek na každý problém urychlí řešení.",
      da: "Én anmodning pr. problem får tingene til at gå hurtigere.",
      de: "Eine Anfrage pro Problem beschleunigt die Bearbeitung.",
      el: "Ένα αίτημα ανά πρόβλημα επιταχύνει τη διαδικασία.",
      es: "Una solicitud por problema agiliza las cosas.",
      fi: "Yksi pyyntö ongelmaa kohden nopeuttaa käsittelyä.",
      fr: "Une demande par problème accélère le traitement.",
      he: "פנייה אחת לכל בעיה מזרזת את הטיפול.",
      hi: "हर समस्या के लिए एक अनुरोध से काम तेज़ी से होता है।",
      hu: "Problémánként egy kérés felgyorsítja az ügyintézést.",
      id: "Satu permintaan per masalah membuat penanganan lebih cepat.",
      it: "Una richiesta per ogni problema velocizza le cose.",
      ja: "1つの問題につき1件のリクエストにすると、対応がスムーズです。",
      ko: "문제당 요청을 하나씩 보내면 더 빨리 처리됩니다.",
      nl: "Eén aanvraag per probleem houdt de vaart erin.",
      no: "Én forespørsel per problem gjør at ting går raskere.",
      pl: "Jedno zgłoszenie na problem przyspiesza obsługę.",
      pt: "Uma solicitação por problema agiliza o atendimento.",
      ro: "O solicitare pentru fiecare problemă grăbește lucrurile.",
      ru: "Один запрос на каждую проблему ускоряет работу.",
      sk: "Jedna požiadavka na každý problém urýchli riešenie.",
      sv: "En förfrågan per problem gör att det går snabbare.",
      th: "หนึ่งคำขอต่อหนึ่งปัญหาช่วยให้ดำเนินการได้เร็วขึ้น",
      tr: "Her sorun için bir talep, işlerin hızlı ilerlemesini sağlar.",
      uk: "Один запит на кожну проблему пришвидшує роботу.",
      vi: "Mỗi vấn đề một yêu cầu giúp xử lý nhanh hơn.",
      "zh-cn": "每个问题提交一个请求，处理会更快。",
      "zh-tw": "每個問題提交一個請求，處理會更快。",
    },
    when_we_reply: {
      ar: "متى نرد",
      bg: "Кога отговаряме",
      cs: "Kdy odpovídáme",
      da: "Hvornår vi svarer",
      de: "Wann wir antworten",
      el: "Πότε απαντάμε",
      es: "Cuándo respondemos",
      fi: "Milloin vastaamme",
      fr: "Quand nous répondons",
      he: "מתי נשיב",
      hi: "हम कब जवाब देते हैं",
      hu: "Mikor válaszolunk",
      id: "Kapan kami membalas",
      it: "Quando rispondiamo",
      ja: "返信の目安",
      ko: "답변 시기",
      nl: "Wanneer we antwoorden",
      no: "Når vi svarer",
      pl: "Kiedy odpowiadamy",
      pt: "Quando respondemos",
      ro: "Când răspundem",
      ru: "Когда мы отвечаем",
      sk: "Kedy odpovedáme",
      sv: "När vi svarar",
      th: "เราจะตอบกลับเมื่อใด",
      tr: "Ne zaman yanıt veriyoruz",
      uk: "Коли ми відповідаємо",
      vi: "Khi nào chúng tôi phản hồi",
      "zh-cn": "回复时间",
      "zh-tw": "回覆時間",
    },
    other_ways: {
      ar: "طرق أخرى للحصول على المساعدة",
      bg: "Други начини да получите помощ",
      cs: "Další způsoby, jak získat pomoc",
      da: "Andre måder at få hjælp på",
      de: "Weitere Hilfe",
      el: "Άλλοι τρόποι για να λάβετε βοήθεια",
      es: "Otras formas de obtener ayuda",
      fi: "Muita tapoja saada apua",
      fr: "Autres façons d'obtenir de l'aide",
      he: "דרכים נוספות לקבל עזרה",
      hi: "मदद पाने के अन्य तरीके",
      hu: "Más segítségkérési lehetőségek",
      id: "Cara lain untuk mendapatkan bantuan",
      it: "Altri modi per ricevere assistenza",
      ja: "その他のサポート方法",
      ko: "다른 도움말 방법",
      nl: "Andere manieren om hulp te krijgen",
      no: "Andre måter å få hjelp på",
      pl: "Inne sposoby uzyskania pomocy",
      pt: "Outras formas de obter ajuda",
      ro: "Alte moduri de a primi ajutor",
      ru: "Другие способы получить помощь",
      sk: "Ďalšie spôsoby, ako získať pomoc",
      sv: "Andra sätt att få hjälp",
      th: "ช่องทางอื่นในการขอความช่วยเหลือ",
      tr: "Yardım almanın diğer yolları",
      uk: "Інші способи отримати допомогу",
      vi: "Các cách khác để nhận trợ giúp",
      "zh-cn": "其他获取帮助的方式",
      "zh-tw": "其他取得協助的方式",
    },
  });

  // Footer
  Object.assign(STRINGS, {
    footer_text: {
      ar: "إجابات وأدلة ومساعدة من فريقنا، متى احتجت إليها.",
      bg: "Отговори, ръководства и помощ от нашия екип, когато имате нужда.",
      cs: "Odpovědi, návody a pomoc od našeho týmu, kdykoli je potřebujete.",
      da: "Svar, vejledninger og hjælp fra vores team, når du har brug for det.",
      de: "Antworten, Anleitungen und Hilfe von unserem Team, wann immer Sie sie brauchen.",
      el: "Απαντήσεις, οδηγοί και βοήθεια από την ομάδα μας, όποτε τα χρειάζεστε.",
      es: "Respuestas, guías y ayuda de nuestro equipo, siempre que las necesites.",
      fi: "Vastauksia, ohjeita ja apua tiimiltämme aina, kun tarvitset.",
      fr: "Des réponses, des guides et l’aide de notre équipe, quand vous en avez besoin.",
      he: "תשובות, מדריכים ועזרה מהצוות שלנו, בכל פעם שתצטרכו.",
      hi: "जब भी आपको ज़रूरत हो, हमारी टीम से जवाब, गाइड और मदद।",
      hu: "Válaszok, útmutatók és segítség csapatunktól, amikor csak szüksége van rá.",
      id: "Jawaban, panduan, dan bantuan dari tim kami, kapan pun Anda membutuhkannya.",
      it: "Risposte, guide e aiuto dal nostro team, ogni volta che ti servono.",
      ja: "必要なときにいつでも、回答やガイド、チームによるサポートをご利用いただけます。",
      ko: "필요할 때 언제든 답변, 가이드, 팀의 도움을 받으세요.",
      nl: "Antwoorden, handleidingen en hulp van ons team, wanneer je ze nodig hebt.",
      no: "Svar, veiledninger og hjelp fra teamet vårt, når du trenger det.",
      pl: "Odpowiedzi, poradniki i pomoc naszego zespołu, zawsze gdy ich potrzebujesz.",
      pt: "Respostas, guias e ajuda da nossa equipe, sempre que você precisar.",
      ro: "Răspunsuri, ghiduri și ajutor de la echipa noastră, ori de câte ori aveți nevoie.",
      ru: "Ответы, руководства и помощь нашей команды, когда они вам нужны.",
      sk: "Odpovede, návody a pomoc od nášho tímu, kedykoľvek ich potrebujete.",
      sv: "Svar, guider och hjälp från vårt team, när du behöver det.",
      th: "คำตอบ คู่มือ และความช่วยเหลือจากทีมของเรา ทุกครั้งที่คุณต้องการ",
      tr: "İhtiyacınız olduğunda ekibimizden yanıtlar, rehberler ve yardım.",
      uk: "Відповіді, посібники та допомога нашої команди, коли вони вам потрібні.",
      vi: "Câu trả lời, hướng dẫn và sự hỗ trợ từ đội ngũ của chúng tôi, bất cứ khi nào bạn cần.",
      "zh-cn": "随时为您提供解答、指南和团队帮助。",
      "zh-tw": "隨時為您提供解答、指南與團隊協助。",
    },
    contact_us: {
      ar: "اتصل بنا",
      bg: "Свържете се с нас",
      cs: "Kontaktujte nás",
      da: "Kontakt os",
      de: "Kontakt",
      el: "Επικοινωνία",
      es: "Contacto",
      fi: "Ota yhteyttä",
      fr: "Nous contacter",
      he: "צור קשר",
      hi: "संपर्क करें",
      hu: "Kapcsolat",
      id: "Hubungi kami",
      it: "Contattaci",
      ja: "お問い合わせ",
      ko: "문의하기",
      nl: "Contact",
      no: "Kontakt oss",
      pl: "Kontakt",
      pt: "Fale conosco",
      ro: "Contactați-ne",
      ru: "Связаться с нами",
      sk: "Kontaktujte nás",
      sv: "Kontakta oss",
      th: "ติดต่อเรา",
      tr: "Bize ulaşın",
      uk: "Зв’язатися з нами",
      vi: "Liên hệ",
      "zh-cn": "联系我们",
      "zh-tw": "聯絡我們",
    },
    support: {
      ar: "الدعم",
      bg: "Поддръжка",
      cs: "Podpora",
      da: "Support",
      de: "Support",
      el: "Υποστήριξη",
      es: "Soporte",
      fi: "Tuki",
      fr: "Assistance",
      he: "תמיכה",
      hi: "सहायता",
      hu: "Támogatás",
      id: "Dukungan",
      it: "Assistenza",
      ja: "サポート",
      ko: "지원",
      nl: "Ondersteuning",
      no: "Brukerstøtte",
      pl: "Wsparcie",
      pt: "Suporte",
      ro: "Asistență",
      ru: "Поддержка",
      sk: "Podpora",
      sv: "Support",
      th: "การสนับสนุน",
      tr: "Destek",
      uk: "Підтримка",
      vi: "Hỗ trợ",
      "zh-cn": "支持",
      "zh-tw": "支援",
    },
    resources: {
      ar: "موارد",
      bg: "Ресурси",
      cs: "Zdroje",
      da: "Ressourcer",
      de: "Ressourcen",
      el: "Πόροι",
      es: "Recursos",
      fi: "Resurssit",
      fr: "Ressources",
      he: "משאבים",
      hi: "संसाधन",
      hu: "Források",
      id: "Sumber daya",
      it: "Risorse",
      ja: "リソース",
      ko: "리소스",
      nl: "Bronnen",
      no: "Ressurser",
      pl: "Zasoby",
      pt: "Recursos",
      ro: "Resurse",
      ru: "Ресурсы",
      sk: "Zdroje",
      sv: "Resurser",
      th: "แหล่งข้อมูล",
      tr: "Kaynaklar",
      uk: "Ресурси",
      vi: "Tài nguyên",
      "zh-cn": "资源",
      "zh-tw": "資源",
    },
  });

  // Home page FAQ
  Object.assign(STRINGS, {
    all_questions: {
      ar: "عرض كل الأسئلة",
      bg: "Вижте всички въпроси",
      cs: "Zobrazit všechny otázky",
      da: "Se alle spørgsmål",
      de: "Alle Fragen anzeigen",
      el: "Όλες οι ερωτήσεις",
      es: "Ver todas las preguntas",
      fi: "Näytä kaikki kysymykset",
      fr: "Voir toutes les questions",
      he: "לכל השאלות",
      hi: "सभी प्रश्न देखें",
      hu: "Az összes kérdés",
      id: "Lihat semua pertanyaan",
      it: "Vedi tutte le domande",
      ja: "すべての質問を見る",
      ko: "모든 질문 보기",
      nl: "Alle vragen bekijken",
      no: "Se alle spørsmål",
      pl: "Zobacz wszystkie pytania",
      pt: "Ver todas as perguntas",
      ro: "Vedeți toate întrebările",
      ru: "Все вопросы",
      sk: "Zobraziť všetky otázky",
      sv: "Se alla frågor",
      th: "ดูคำถามทั้งหมด",
      tr: "Tüm soruları görün",
      uk: "Усі запитання",
      vi: "Xem tất cả câu hỏi",
      "zh-cn": "查看所有问题",
      "zh-tw": "查看所有問題",
    },
    open_article: {
      ar: "فتح المقالة",
      bg: "Отваряне на статията",
      cs: "Otevřít článek",
      da: "Åbn artiklen",
      de: "Beitrag öffnen",
      el: "Άνοιγμα του άρθρου",
      es: "Abrir el artículo",
      fi: "Avaa artikkeli",
      fr: "Ouvrir l’article",
      he: "פתיחת המאמר",
      hi: "लेख खोलें",
      hu: "A cikk megnyitása",
      id: "Buka artikel",
      it: "Apri l’articolo",
      ja: "記事を開く",
      ko: "문서 열기",
      nl: "Het artikel openen",
      no: "Åpne artikkelen",
      pl: "Otwórz artykuł",
      pt: "Abrir o artigo",
      ro: "Deschideți articolul",
      ru: "Открыть статью",
      sk: "Otvoriť článok",
      sv: "Öppna artikeln",
      th: "เปิดบทความ",
      tr: "Makaleyi açın",
      uk: "Відкрити статтю",
      vi: "Mở bài viết",
      "zh-cn": "打开文章",
      "zh-tw": "開啟文章",
    },
  });

  function currentLanguage() {
    return (document.documentElement.getAttribute("lang") || "en").toLowerCase();
  }

  // The visitor's translation of a key, or null to keep the English text
  function translate(key) {
    const entry = STRINGS[key];
    if (!entry) return null;
    const lang = currentLanguage();
    return entry[lang] || entry[lang.split("-")[0]] || null;
  }

  function applyTranslations(root) {
    const scope = root || document;
    scope.querySelectorAll("[data-mn-t]").forEach((element) => {
      const text = translate(element.getAttribute("data-mn-t"));
      if (text) element.textContent = text;
    });
    scope.querySelectorAll("[data-mn-t-aria]").forEach((element) => {
      const text = translate(element.getAttribute("data-mn-t-aria"));
      if (text) element.setAttribute("aria-label", text);
    });
    // On a wrapper around Zendesk's search helper; languages without a
    // translation keep Zendesk's own placeholder
    scope.querySelectorAll("[data-mn-t-placeholder]").forEach((element) => {
      const text = translate(element.getAttribute("data-mn-t-placeholder"));
      const input = element.querySelector('input[type="search"]');
      if (text && input) input.setAttribute("placeholder", text);
    });
  }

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

  function initModeToggle() {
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

  function initNotice() {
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

  function initStickyHeader() {
    const header = document.querySelector("[data-mn-header]");
    const sentinel = document.querySelector("[data-mn-header-sentinel]");
    if (!header || !sentinel || !("IntersectionObserver" in window)) return;
    new IntersectionObserver((entries) => {
      header.classList.toggle("is-scrolled", !entries[0].isIntersecting);
    }).observe(sentinel);
  }

  function initMobileMenu() {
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
  function initYear() {
    const year = String(new Date().getFullYear());
    document.querySelectorAll("[data-mn-year]").forEach((element) => {
      element.textContent = year;
    });
  }

  // Monora's topic icons. Admins pick one per category (or per section in a
  // help center with one category) in the "Category icons" setting, as
  // "name or ID:icon name" pairs. Icon names that aren't in this set are ignored,
  // so nothing from the setting reaches the page as markup.

  const ICONS = {
    book: '<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5V4.5z"/><path d="M5 19.5A1.5 1.5 0 0 0 6.5 21H19v-3"/>',
    bolt: '<path d="M13 3L5 13h6l-1 8 8-10h-6z"/>',
    bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
    box: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/>',
    briefcase:
      '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5h6v2M3 12h18"/>',
    calendar:
      '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    camera:
      '<path d="M4 8h3l2-2.5h6L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
    card: '<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h4"/>',
    cart: '<path d="M3 4h2l2.2 11h10.6L20 7H6.2"/><circle cx="9" cy="19.5" r="1.5"/><circle cx="17" cy="19.5" r="1.5"/>',
    chart: '<path d="M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6"/>',
    chat: '<path d="M4 5.5h16v10H9l-5 4z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    cloud:
      '<path d="M7 18a4 4 0 0 1-.5-8A5.5 5.5 0 0 1 17 9a4.5 4.5 0 0 1 .5 9z"/>',
    code: '<path d="M9 8l-4 4 4 4M15 8l4 4-4 4"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
    device:
      '<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>',
    download: '<path d="M12 4v11M7 10l5 5 5-5M4 20h16"/>',
    file: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 13h6M9 17h4"/>',
    folder:
      '<path d="M3 6.5A1.5 1.5 0 0 1 4.5 5H9l2 2h8.5A1.5 1.5 0 0 1 21 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5z"/>',
    gift: '<rect x="3.5" y="8" width="17" height="4" rx="1"/><path d="M5 12v8h14v-8M12 8v12M12 8C11 5 7 4 7 6.5S12 8 12 8zM12 8c1-3 5-4 5-1.5S12 8 12 8z"/>',
    globe:
      '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z"/>',
    heart:
      '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
    home: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8v.01"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l8-8M16 7l2 2M14 9l2 2"/>',
    laptop:
      '<rect x="5" y="5" width="14" height="10" rx="1"/><path d="M3 19h18"/>',
    lifebuoy:
      '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.5"/><path d="M5.6 5.6l3.9 3.9M14.5 14.5l3.9 3.9M18.4 5.6l-3.9 3.9M9.5 14.5l-3.9 3.9"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1"/><path d="M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    mail: '<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3.5 7l8.5 6 8.5-6"/>',
    phone:
      '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1z"/>',
    play: '<circle cx="12" cy="12" r="9"/><path d="M10 8.5l5.5 3.5-5.5 3.5z"/>',
    question:
      '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.6v.6M12 17v.01"/>',
    receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
    return: '<path d="M9 14l-4-4 4-4"/><path d="M5 10h9a5 5 0 0 1 0 10h-3"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.4-4.4"/>',
    settings:
      '<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
    shield:
      '<path d="M12 3l7 3v5.5c0 4.3-3 7.9-7 9.5-4-1.6-7-5.2-7-9.5V6z"/><path d="M9 12l2 2 4-4"/>',
    sparkle:
      '<path d="M12 3l1.8 4.7 4.7 1.8-4.7 1.8L12 16l-1.8-4.7-4.7-1.8 4.7-1.8z"/>',
    star: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>',
    tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.5"/>',
    terminal:
      '<rect x="3.5" y="5" width="17" height="14" rx="2"/><path d="M8 10l2.5 2L8 14M12.5 14H16"/>',
    truck:
      '<path d="M3 6h11v10H3zM14 9h4l3 3v4h-7"/><circle cx="7" cy="17.5" r="1.5"/><circle cx="17" cy="17.5" r="1.5"/>',
    user: '<circle cx="12" cy="8.5" r="3.5"/><path d="M5 19.5c1.2-3.2 3.8-5 7-5s5.8 1.8 7 5"/>',
    users:
      '<circle cx="9" cy="9" r="3"/><path d="M3.5 19c.8-2.7 2.8-4 5.5-4s4.7 1.3 5.5 4"/><circle cx="16.5" cy="9.5" r="2.5"/><path d="M15.5 14.6c2.3 0 4.2 1.3 5 3.9"/>',
    wrench:
      '<path d="M14.7 6.3a4 4 0 0 1 5-1l-2.7 2.7 1 1 2.7-2.7a4 4 0 0 1-5.3 5.3L9 18a2.1 2.1 0 0 1-3-3l6.4-6.4a4 4 0 0 1 2.3-2.3z"/>',
  };

  const DEFAULT_ICON = "folder";

  function iconSvg(name, size) {
    const paths = ICONS[name] || ICONS[DEFAULT_ICON];
    const px = size || 24;
    return `<svg class="mn-icon" width="${px}" height="${px}" viewBox="0 0 24 24" aria-hidden="true">${paths}</svg>`;
  }

  // "360001234:box, 360005678:card" -> { "360001234": "box", ... }
  // Keys are category or section IDs, or their names in any letter case
  function iconKey(text) {
    return String(text || "")
      .trim()
      .replace(/\s+/g, " ")
      .toLowerCase();
  }

  // Words of a name, lowercase, separated by single spaces, so names can be
  // compared as whole words ("Billing" in "Billing and plans")
  function words(text) {
    return ` ${iconKey(text).replace(/[\s.,;:!?()[\]{}"'’&/\\|+–—-]+/g, " ")} `;
  }

  // The icon for a category or section: its ID or exact name first, then a
  // name from the setting that appears as whole words in it (or with a plural
  // "s"); the one that comes first in the name wins, then the longest
  function matchIcon(map, id, title) {
    if (id && map[id]) return map[id];
    const key = iconKey(title);
    if (!key) return null;
    if (map[key]) return map[key];
    const haystack = words(key);
    let best = null;
    Object.keys(map).forEach((name) => {
      if (/^\d+$/.test(name)) return;
      const needle = words(name).trim();
      if (!needle) return;
      let at = haystack.indexOf(` ${needle} `);
      if (at < 0) at = haystack.indexOf(` ${needle}s `);
      if (at < 0) return;
      if (
        !best ||
        at < best.at ||
        (at === best.at && needle.length > best.length)
      ) {
        best = { at, length: needle.length, icon: map[name] };
      }
    });
    return best ? best.icon : null;
  }

  function parseIconSetting(text) {
    const map = {};
    (text || "").split(/[,\n;]+/).forEach((pair) => {
      const split = pair.lastIndexOf(":");
      if (split < 1) return;
      const key = iconKey(pair.slice(0, split));
      const name = pair
        .slice(split + 1)
        .trim()
        .toLowerCase();
      if (key && ICONS[name]) map[key] = name;
    });
    return map;
  }

  // Monora: popular searches, topic icons and the fade-in as sections scroll into view.


  function initPopularSearches() {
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

  function initTopicIcons() {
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
  function initReveal() {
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
  function initRecentIntro() {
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

  // Reads lists the templates don't get (categories, sections,
  // articles) from the public Help Center API. Answers are kept in the
  // visitor's session for a few minutes, so moving between pages doesn't ask
  // for the same lists again. Each visitor (and signed-out visitors) gets their
  // own cache, because signed-in people can see content others can't.

  const PREFIX = "monora-api:";
  const CACHE_MS = 10 * 60 * 1000;

  // A short, opaque key for the current visitor: no name or email is stored
  function visitorKey() {
    const user = window.HelpCenter && window.HelpCenter.user;
    const source = user ? `${user.role || ""}|${user.identifier || ""}` : "";
    let hash = 5381;
    for (let i = 0; i < source.length; i++) {
      hash = ((hash << 5) + hash + source.charCodeAt(i)) | 0;
    }
    return (hash >>> 0).toString(36);
  }

  function storage() {
    try {
      return window.sessionStorage;
    } catch (e) {
      // Blocked storage: every page asks the API
      return null;
    }
  }

  function read(store, key) {
    try {
      const entry = JSON.parse(store.getItem(key));
      if (entry && Date.now() - entry.time < CACHE_MS) return entry.data;
    } catch (e) {
      // Something else under this key: ask the API instead
    }
    return null;
  }

  // Drops answers that are too old, so the session doesn't fill up
  function prune(store) {
    for (let i = store.length - 1; i >= 0; i--) {
      const key = store.key(i);
      if (key && key.indexOf(PREFIX) === 0 && read(store, key) === null) {
        store.removeItem(key);
      }
    }
  }

  function write(store, key, data) {
    try {
      prune(store);
      store.setItem(key, JSON.stringify({ time: Date.now(), data }));
    } catch (e) {
      // Full or blocked: the next page asks the API again
    }
  }

  function getJson(url) {
    const store = storage();
    const key = `${PREFIX}${visitorKey()}:${url}`;
    const cached = store ? read(store, key) : null;
    if (cached) return Promise.resolve(cached);
    return fetch(url, {
      credentials: "same-origin",
      headers: { Accept: "application/json" },
    })
      .then((response) =>
        response.ok ? response.json() : Promise.reject(response.status)
      )
      .then((data) => {
        if (store) write(store, key, data);
        return data;
      });
  }

  // Monora: sidebar with the other topics (category page) or the category's
  // sections (section and article pages). Templates don't get these lists, so
  // they come from the public Help Center API, in the visitor's language.
  // Text is set with textContent only.


  const API = "/api/v2/help_center";
  const MAX_PAGES = 5;

  function helpCenterLocale() {
    return (
      document.documentElement.getAttribute("lang") || "en-us"
    ).toLowerCase();
  }

  // Follows next_page, so long lists aren't cut at 100 items
  function fetchAll(url, key, items, page) {
    return getJson(url).then((data) => {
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

  function render$1(nav, items, currentId) {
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

  function initSideNav() {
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
      .then((items) => render$1(nav, items, currentId))
      .catch(() => {
        nav.hidden = true;
      });
  }

  // Monora: the footer's categories column. The footer template doesn't get
  // the category list, so it comes from the public Help Center API, in the
  // visitor's language. Text is set with textContent only.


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

  function initFooterCategories() {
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

  // Filter buttons for the home page guide and FAQ: "All" and one button per
  // option, with aria-pressed on the chosen one.


  function buildFilters(container, options, onSelect) {
    const buttons = [];
    const select = (key) => {
      buttons.forEach((button) =>
        button.setAttribute("aria-pressed", String(button.mnKey === key))
      );
      onSelect(key);
    };
    [{ key: "", name: translate("all_categories") || "All" }]
      .concat(options)
      .forEach((option) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "mn-pill";
        button.textContent = option.name;
        button.mnKey = option.key;
        button.setAttribute("aria-pressed", String(option.key === ""));
        button.addEventListener("click", () => select(option.key));
        container.appendChild(button);
        buttons.push(button);
      });
    container.hidden = false;
  }

  // Popular articles guide: category filter buttons, built from each row's
  // category label. They only appear when the rows come from two or more
  // categories; without the script, the full list shows.


  function categoryOf(row) {
    const step = row.querySelector(
      '[data-mn-guide-category] [data-mn-step*="/categories/"]'
    );
    return step
      ? { key: step.getAttribute("data-mn-step"), name: step.textContent.trim() }
      : null;
  }

  function initGuides() {
    const box = document.querySelector("[data-mn-guides]");
    if (!box) return;
    const filters = box.querySelector("[data-mn-guides-filters]");
    const count = box.querySelector("[data-mn-guides-count]");
    if (!filters) return;

    const rows = Array.prototype.slice.call(box.querySelectorAll(".mn-guide"));
    const categories = [];
    rows.forEach((row) => {
      const category = categoryOf(row);
      row.mnCategory = category ? category.key : "";
      if (category && !categories.some((c) => c.key === category.key)) {
        categories.push(category);
      }
    });
    if (categories.length < 2) return;

    const showing = (shown) =>
      (translate("guides_count") || "Showing {shown} of {total}")
        .replace("{shown}", shown)
        .replace("{total}", rows.length);

    buildFilters(filters, categories, (key) => {
      let shown = 0;
      rows.forEach((row) => {
        row.hidden = key !== "" && row.mnCategory !== key;
        if (!row.hidden) shown++;
      });
      if (count) count.textContent = showing(shown);
    });
    if (count) count.textContent = showing(rows.length);
  }

  // Search results: long filter lists show five items and a "show more" button
  const VISIBLE = 5;

  function initFilterLists() {
    document.querySelectorAll("[data-mn-filter-list]").forEach((list) => {
      const items = list.querySelectorAll(":scope > li");
      const more = list.parentNode.querySelector("[data-mn-filter-more]");
      if (!more || items.length <= VISIBLE + 1) return;
      // Keep the list open when the selected filter would be hidden
      for (let i = VISIBLE; i < items.length; i++) {
        if (items[i].querySelector('[aria-current="page"]')) return;
      }
      for (let i = VISIBLE; i < items.length; i++) {
        items[i].setAttribute("data-mn-filter-extra", "");
      }
      more.hidden = false;
      more.addEventListener("click", () => {
        list.classList.add("is-expanded");
        more.remove();
        const first = items[VISIBLE].querySelector("a");
        if (first) first.focus();
      });
    });
  }

  // The search helper's submit is an <input>, which can't hold an icon.
  // Swap it for a button with the same name, value and label, plus an arrow.
  const ARROW =
    '<svg class="mn-icon mn-icon--dir" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

  function initSearchButtons() {
    document
      .querySelectorAll('.mn-search-box input[type="submit"]')
      .forEach((input) => {
        const button = document.createElement("button");
        button.type = "submit";
        button.className = "mn-search-submit";
        if (input.name) {
          button.name = input.name;
          button.value = input.value;
        }
        const label = document.createElement("span");
        label.className = "mn-search-submit__label";
        label.textContent = input.value;
        button.appendChild(label);
        button.insertAdjacentHTML("beforeend", ARROW);
        input.replaceWith(button);
      });
  }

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

  function buildFaq(container) {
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

  function initFaq() {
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

  function initHashTargets() {
    revealTarget();
    window.addEventListener("hashchange", revealTarget);
  }

  // Release notes: the timeline starts at the first version's dot, not
  // above an introduction that comes before it
  function initReleaseLines() {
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

  function initHomeFaq() {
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

  // Monora: article page behavior. Contents list with the current heading
  // highlighted, reading time, copy link, code copy buttons, scrollable tables,
  // tabs written by authors, previous/next links and the article tree.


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

  function initToc() {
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

  function initReadTime() {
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

  function initCopyLink() {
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
  function initCodeBlocks() {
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
  function initTables() {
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
  function initTabs() {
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
  function initPager() {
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
  function initTree() {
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
  function initSideDetails() {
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
  function initVoteNames() {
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

  // Monora's page behavior, bundled into script.js with the shared scripts.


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

})();
