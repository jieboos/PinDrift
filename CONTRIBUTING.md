# Contributing to PinDrift

Thank you for helping make Pinterest reference browsing calmer and smoother!

## Quick Dev Setup

```bash
npm install
npm run typecheck
npm run build
npm test
npm run serve:demo
```

Open `http://127.0.0.1:4173/` to test changes interactively in the offline sandbox.

## Adding a New Language (i18n)

PinDrift keeps all UI translations in one strongly typed file:

1. Add your locale code to `ResolvedLocale` and `LOCALE_OPTIONS` in `src/core/i18n.ts`.
2. Add your translation object implementing `I18nMessages` to `DICTIONARIES` and map browser codes in `resolveLocale()`.
3. Optionally add `extension/_locales/<locale>/messages.json` and popup labels in `extension/popup.js`.
4. Run `npm run typecheck && npm test` — our i18n unit test automatically checks that every locale has complete keys and valid placeholder tokens.

## Fixing a Pinterest Selector

Pinterest occasionally updates DOM attributes. Keep selectors semantic (prefer `data-test-id`, `role`, `aria-*`, and URL structure in `src/adapter/selectors.ts` rather than obfuscated CSS classes).
