# Kern Fysiotherapie — multilingual physiotherapy website

A static, five-page marketing site for a physiotherapy practice, built with plain
HTML, CSS and vanilla JavaScript. No build step, no dependencies — open
`index.html` in a browser and it runs.

## Pages

| File | Purpose |
|---|---|
| `index.html` | Home — hero, stats, treatments, method, practice intro, reviews |
| `services.html` | Six treatments in detail, conditions treated, FAQ accordion |
| `about.html` | Practice story, values, team, facilities |
| `rates.html` | Prices per treatment, insurance/reimbursement, terms |
| `contact.html` | Appointment form, practice details, travel directions |

## Languages

Five languages ship in full: **Dutch (default)**, English, Spanish, Korean and
Chinese. The selector lives in the header on every page; the choice is stored in
`localStorage` under `kern-lang` and survives navigation and reloads.

Switching a language updates every visible string plus `<html lang>`, the
document title and the meta description — no page reload.

### How it works

Every translatable node carries a `data-i18n*` attribute naming a key:

| Attribute | Target |
|---|---|
| `data-i18n` | `textContent` |
| `data-i18n-html` | `innerHTML` (strings that contain markup, e.g. the emphasised hero span) |
| `data-i18n-placeholder` | `placeholder` |
| `data-i18n-aria-label` | `aria-label` |
| `data-i18n-alt` | `alt` |
| `data-i18n-content` | `content` (meta description) |
| `data-i18n-doc-title` | `document.title` (on the `<title>` element) |

Dictionaries live in `assets/js/lang/<code>.js` and each define
`window.I18N.<code> = { key: value }`. All five files are loaded up front (they
are small, and static `<script>` tags keep the site working from `file://`,
where `fetch()` would be blocked).

`assets/js/i18n.js` resolves a key against the active language, falls back to
Dutch, and finally to the key itself — so a missing string never renders blank.

### Adding a language

1. Copy `assets/js/lang/nl.js` to `assets/js/lang/<code>.js` and translate the
   values. Keep every key.
2. Add an entry to the `LANGS` array in `assets/js/i18n.js`
   (`{ code, abbr, native, english }`).
3. Add `<script src="assets/js/lang/<code>.js"></script>` to all five pages,
   before `i18n.js`.

To check that a new dictionary is complete:

```bash
node -e "global.window={};['nl','en','es','ko','zh'].forEach(l=>require('./assets/js/lang/'+l+'.js'));const I=global.window.I18N;const b=Object.keys(I.nl);Object.keys(I).forEach(l=>console.log(l,b.filter(k=>!(k in I[l]))))"
```

## Design system

Tokens are defined once at the top of `assets/css/styles.css`.

- **Palette** — near-black ink `#0C1512` on a warm off-white `#FAFAF8`, with a
  deep teal accent `#14615C`. All text/background pairs meet WCAG AA (4.5:1);
  the review stars meet 3:1 as a non-text graphic.
- **Type** — Inter throughout, with Instrument Serif for display headings.
  Korean and Chinese fall back to the sans stack for headings, since the serif
  has no CJK glyphs; Korean additionally uses `word-break: keep-all` so words
  are not split mid-token.
- **Layout** — a single 1200px container, fluid `clamp()` type and spacing,
  breakpoints at 700 / 860 / 1000px.

## Accessibility

- Skip link, semantic landmarks, and a visible 3px focus ring on every control.
- The language menu is a keyboard-operable listbox (arrows, Escape, Tab).
- The mobile drawer moves focus to its close button, traps Tab while open, and
  restores focus on close.
- Interactive targets are at least 44×44px.
- `prefers-reduced-motion` disables scroll reveals and transitions.

## Notes

- The contact form is front-end only: it validates and shows a confirmation, but
  posts nothing. Point it at a backend or a form service to make it live.
- Practice details (address, phone, KvK/AGB numbers, rates, team members and
  reviews) are placeholders — replace them with the real ones before launch.
- Photos are loaded from Unsplash and the fonts from Google Fonts, so the page
  needs a network connection to look complete. Self-host both if you want it to
  work fully offline.
