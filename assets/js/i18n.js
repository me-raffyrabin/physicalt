/* ==========================================================================
   i18n — attribute-driven translation layer
   Default language: Dutch (nl). Choice is remembered in localStorage.
   ========================================================================== */
(function () {
  "use strict";

  var STORAGE_KEY = "kern-lang";
  var DEFAULT_LANG = "nl";

  var LANGS = [
    { code: "nl", abbr: "NL", native: "Nederlands", english: "Dutch" },
    { code: "en", abbr: "EN", native: "English",    english: "English" },
    { code: "es", abbr: "ES", native: "Español",    english: "Spanish" },
    { code: "ko", abbr: "KO", native: "한국어",      english: "Korean" },
    { code: "zh", abbr: "ZH", native: "中文",        english: "Chinese" }
  ];

  var dict = window.I18N || {};
  var current = DEFAULT_LANG;

  function isSupported(code) {
    for (var i = 0; i < LANGS.length; i++) {
      if (LANGS[i].code === code) return true;
    }
    return false;
  }

  function meta(code) {
    for (var i = 0; i < LANGS.length; i++) {
      if (LANGS[i].code === code) return LANGS[i];
    }
    return LANGS[0];
  }

  /* Stored choice wins; otherwise fall back to Dutch as requested. */
  function readStored() {
    try {
      var saved = window.localStorage.getItem(STORAGE_KEY);
      return isSupported(saved) ? saved : DEFAULT_LANG;
    } catch (e) {
      return DEFAULT_LANG;
    }
  }

  function persist(code) {
    try { window.localStorage.setItem(STORAGE_KEY, code); } catch (e) { /* private mode */ }
  }

  /* Look up a key, falling back to Dutch and then to the key itself so a
     missing string never renders as an empty element. */
  function t(key, lang) {
    var code = lang || current;
    if (dict[code] && dict[code][key] != null) return dict[code][key];
    if (dict[DEFAULT_LANG] && dict[DEFAULT_LANG][key] != null) return dict[DEFAULT_LANG][key];
    return key;
  }

  var ATTR_MAP = [
    ["data-i18n-placeholder", "placeholder"],
    ["data-i18n-aria-label", "aria-label"],
    ["data-i18n-title", "title"],
    ["data-i18n-content", "content"],
    ["data-i18n-alt", "alt"],
    ["data-i18n-value", "value"]
  ];

  function apply(root) {
    var scope = root || document;

    scope.querySelectorAll("[data-i18n]").forEach(function (el) {
      el.textContent = t(el.getAttribute("data-i18n"));
    });

    /* Strings that legitimately contain markup (emphasis spans, line breaks).
       All values come from our own bundled dictionaries, never user input. */
    scope.querySelectorAll("[data-i18n-html]").forEach(function (el) {
      el.innerHTML = t(el.getAttribute("data-i18n-html"));
    });

    ATTR_MAP.forEach(function (pair) {
      scope.querySelectorAll("[" + pair[0] + "]").forEach(function (el) {
        el.setAttribute(pair[1], t(el.getAttribute(pair[0])));
      });
    });

    var titleEl = document.querySelector("title[data-i18n-doc-title]");
    if (titleEl) document.title = t(titleEl.getAttribute("data-i18n-doc-title"));
  }

  function setLanguage(code, opts) {
    if (!isSupported(code)) code = DEFAULT_LANG;
    current = code;

    document.documentElement.setAttribute("lang", code);
    apply();
    persist(code);

    document.dispatchEvent(new CustomEvent("languagechange", {
      detail: { lang: code, meta: meta(code), silent: !!(opts && opts.silent) }
    }));
  }

  window.i18n = {
    langs: LANGS,
    defaultLang: DEFAULT_LANG,
    get current() { return current; },
    t: t,
    apply: apply,
    meta: meta,
    set: setLanguage,
    init: function () { setLanguage(readStored(), { silent: true }); }
  };

  /* Translate as early as possible so the page never flashes untranslated. */
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", window.i18n.init);
  } else {
    window.i18n.init();
  }
})();
