/* ==========================================================================
   Site behaviour: language switcher, mobile drawer, header state,
   accordions, scroll reveal, contact form.
   ========================================================================== */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Language switcher ------------------------------------------ */

  function buildLangMenu() {
    var root = document.querySelector("[data-lang]");
    if (!root) return;

    var toggle = root.querySelector("[data-lang-toggle]");
    var menu = root.querySelector("[data-lang-menu]");
    var codeEl = root.querySelector("[data-lang-code]");
    if (!toggle || !menu) return;

    window.i18n.langs.forEach(function (lang) {
      var opt = document.createElement("button");
      opt.type = "button";
      opt.className = "lang__option";
      opt.setAttribute("role", "option");
      opt.setAttribute("lang", lang.code);
      /* Spell the name out: the two-letter abbr is decorative and the native
         label alone tells a screen-reader user little in another language. */
      opt.setAttribute("aria-label", lang.native + " — " + lang.english);
      opt.dataset.langCode = lang.code;
      opt.innerHTML =
        '<span class="lang__abbr" aria-hidden="true">' + lang.abbr + "</span>" +
        '<span class="lang__names">' +
          '<span class="lang__native">' + lang.native + "</span>" +
          '<span class="lang__english">' + lang.english + "</span>" +
        "</span>" +
        '<svg class="lang__check" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
        'stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<path d="M20 6 9 17l-5-5"/></svg>';

      opt.addEventListener("click", function () {
        window.i18n.set(lang.code);
        close();
        toggle.focus();
      });

      menu.appendChild(opt);
    });

    function open() {
      root.classList.add("is-open");
      toggle.setAttribute("aria-expanded", "true");
      var selected = menu.querySelector('[aria-selected="true"]');
      (selected || menu.firstElementChild).focus();
    }

    function close() {
      root.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    }

    function isOpen() { return root.classList.contains("is-open"); }

    toggle.addEventListener("click", function () {
      isOpen() ? close() : open();
    });

    /* Roving keyboard support inside the listbox. */
    menu.addEventListener("keydown", function (e) {
      var options = Array.prototype.slice.call(menu.querySelectorAll(".lang__option"));
      var index = options.indexOf(document.activeElement);

      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        var next = e.key === "ArrowDown" ? index + 1 : index - 1;
        if (next < 0) next = options.length - 1;
        if (next >= options.length) next = 0;
        options[next].focus();
      } else if (e.key === "Escape") {
        close();
        toggle.focus();
      } else if (e.key === "Tab") {
        close();
      }
    });

    toggle.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown" && !isOpen()) {
        e.preventDefault();
        open();
      }
    });

    document.addEventListener("click", function (e) {
      if (isOpen() && !root.contains(e.target)) close();
    });

    function sync() {
      var meta = window.i18n.meta(window.i18n.current);
      if (codeEl) codeEl.textContent = meta.abbr;
      menu.querySelectorAll(".lang__option").forEach(function (opt) {
        opt.setAttribute("aria-selected", String(opt.dataset.langCode === window.i18n.current));
      });
    }

    document.addEventListener("languagechange", sync);
    sync();
  }

  /* Brief dim while strings swap so the change reads as intentional. */
  function fadeOnSwitch() {
    if (reduceMotion) return;
    document.addEventListener("languagechange", function (e) {
      if (e.detail.silent) return;
      document.body.classList.add("is-switching");
      window.setTimeout(function () {
        document.body.classList.remove("is-switching");
      }, 160);
    });
  }

  /* ---------- Header shadow on scroll ------------------------------------ */

  function headerState() {
    var header = document.querySelector("[data-header]");
    if (!header) return;

    var ticking = false;
    function update() {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
      ticking = false;
    }
    window.addEventListener("scroll", function () {
      if (!ticking) {
        window.requestAnimationFrame(update);
        ticking = true;
      }
    }, { passive: true });
    update();
  }

  /* ---------- Mobile drawer ---------------------------------------------- */

  function drawer() {
    var panel = document.querySelector("[data-drawer]");
    var openBtn = document.querySelector("[data-drawer-open]");
    var closeBtn = document.querySelector("[data-drawer-close]");
    if (!panel || !openBtn) return;

    var lastFocus = null;

    function focusables() {
      return Array.prototype.filter.call(
        panel.querySelectorAll("a[href], button:not([disabled])"),
        function (el) { return el.offsetParent !== null; }
      );
    }

    function open() {
      lastFocus = document.activeElement;
      panel.classList.add("is-open");
      panel.removeAttribute("aria-hidden");
      openBtn.setAttribute("aria-expanded", "true");
      document.body.classList.add("is-locked");
      /* Safe to focus synchronously: .drawer.is-open flips visibility with a
         0s transition, so the panel is focusable as soon as styles recalc. */
      if (closeBtn) closeBtn.focus();
    }

    function close() {
      panel.classList.remove("is-open");
      panel.setAttribute("aria-hidden", "true");
      openBtn.setAttribute("aria-expanded", "false");
      document.body.classList.remove("is-locked");
      /* Never drop focus to <body> — fall back to the button that opened it. */
      var target = (lastFocus && lastFocus !== document.body && document.contains(lastFocus))
        ? lastFocus
        : openBtn;
      target.focus();
    }

    openBtn.addEventListener("click", open);
    if (closeBtn) closeBtn.addEventListener("click", close);

    panel.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", close);
    });

    document.addEventListener("keydown", function (e) {
      if (!panel.classList.contains("is-open")) return;

      if (e.key === "Escape") {
        close();
        return;
      }

      /* Keep Tab inside the drawer — it covers the page, so anything behind
         it must not be reachable. */
      if (e.key === "Tab") {
        var items = focusables();
        if (!items.length) return;
        var first = items[0];
        var last = items[items.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });

    /* Desktop breakpoint takes over — make sure the drawer never lingers. */
    window.matchMedia("(min-width: 1000px)").addEventListener("change", function (e) {
      if (e.matches && panel.classList.contains("is-open")) close();
    });
  }

  /* ---------- Accordion --------------------------------------------------- */

  function accordions() {
    document.querySelectorAll("[data-acc-btn]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var expanded = btn.getAttribute("aria-expanded") === "true";
        var group = btn.closest("[data-accordion]");

        if (group && !expanded) {
          group.querySelectorAll("[data-acc-btn]").forEach(function (other) {
            if (other !== btn) other.setAttribute("aria-expanded", "false");
          });
        }
        btn.setAttribute("aria-expanded", String(!expanded));
      });
    });
  }

  /* ---------- Scroll reveal ----------------------------------------------- */

  function reveal() {
    var items = document.querySelectorAll(".reveal");
    if (!items.length) return;

    if (reduceMotion || !("IntersectionObserver" in window)) {
      items.forEach(function (el) { el.classList.add("is-in"); });
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });

    items.forEach(function (el) { observer.observe(el); });
  }

  /* ---------- Active nav link --------------------------------------------- */

  function activeNav() {
    var path = window.location.pathname.split("/").pop() || "index.html";
    document.querySelectorAll("[data-nav-link]").forEach(function (link) {
      if (link.getAttribute("href") === path) {
        link.setAttribute("aria-current", "page");
      }
    });
  }

  /* ---------- Contact form ------------------------------------------------ */

  function contactForm() {
    var form = document.querySelector("[data-contact-form]");
    if (!form) return;
    var status = form.querySelector("[data-form-status]");

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.reportValidity()) return;

      if (status) {
        status.classList.add("is-visible");
        status.setAttribute("role", "status");
      }
      form.reset();
      if (status) status.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
    });
  }

  /* ---------- Footer year -------------------------------------------------- */

  function currentYear() {
    document.querySelectorAll("[data-year]").forEach(function (el) {
      el.textContent = String(new Date().getFullYear());
    });
  }

  function init() {
    buildLangMenu();
    fadeOnSwitch();
    headerState();
    drawer();
    accordions();
    reveal();
    activeNav();
    contactForm();
    currentYear();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
