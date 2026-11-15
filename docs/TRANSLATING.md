# Translations

The app has its own small i18n layer (no library) in `frontend/src/i18n`. Polish is the source language and English is complete, so every screen, toast and error message is available in both. All UI text goes through `t("module.key")` — never hard-code a string in a component.

- **Texts** live in `frontend/src/i18n/locales/<lang>/<module>.json` (`app`, `common`, `deposit`, `errors`, `nav`, `planner`, `recipes`, `settings`, `shopping`). The file name is the first part of the key, so `t("deposit.details.usedToast")` is `deposit.json` → `details` → `usedToast`.
- **Placeholders and plurals:** `{count}`-style placeholders are filled from the second argument of `t(...)`. A text that depends on a number is an object with plural forms (`one`, `few`, `many`, `other`; `other` is required), picked by the `count` variable.
- **Adding or changing a text:** add the key to `pl/<module>.json` first (it defines the keys), then to `en/<module>.json`. English is type-checked against Polish, so a missing or misspelled key fails `cd frontend && npx tsc -b`.
- **Adding a language:**
  1. Add its code to `Language` and `LANGUAGES` in `frontend/src/i18n/index.ts` (with a flag code from [flag-icons](https://flagicons.lipis.dev/) and a BCP 47 locale such as `de-DE`).
  2. Copy `locales/en/` to `locales/<code>/`, translate the JSON files and register the language in `MESSAGES` in `i18n/index.ts`.
  3. Add its date-fns locale to `DATE_LOCALES` in `i18n/dateLocale.ts`.
  4. Nothing to do for server errors: they are translated from the `errors.server.*` texts you just copied (see below).
  
  A missing key falls back to Polish, then to the key itself, so nothing ever renders empty.
- **Server errors:** the backend always answers in Polish, but every error also carries a stable `code` (and `params` for placeholders), e.g. `{ "code": "INVALID_CURRENCY", "message": "Nieprawidłowa waluta" }`. The client translates by code, so rewording a message on the server never breaks a translation. When you add an error to the backend, add a `code`, map it in `SERVER_CODES` (`i18n/serverMessages.ts`) and add the text under `server` in `errors.json` for each language. An error without a known code falls back to the generic message of the screen that failed.
- **Editor tip:** the [i18n Ally](https://marketplace.visualstudio.com/items?itemName=Lokalise.i18n-ally) VS Code extension shows the translation next to each `t("...")` and lets you edit it in place. It needs a small config (`.vscode/settings.json` plus `.vscode/i18n-ally-custom-framework.yml`), which is not committed — see the settings below.

```jsonc
// .vscode/settings.json
{
  "i18n-ally.localesPaths": ["frontend/src/i18n/locales"],
  "i18n-ally.pathMatcher": "{locale}/{namespace}.json",
  "i18n-ally.namespace": true,
  "i18n-ally.enabledParsers": ["json"],
  "i18n-ally.enabledFrameworks": ["custom"],
  "i18n-ally.keystyle": "nested",
  "i18n-ally.sourceLanguage": "pl",
  "i18n-ally.displayLanguage": "pl"
}
```

```yaml
# .vscode/i18n-ally-custom-framework.yml
languageIds: [typescript, typescriptreact]
usageMatchRegex:
  - "[^\\w\\d]t(?:Now)?\\(\\s*['\"`]({key})['\"`]"
  - "labelKey:\\s*['\"`]({key})['\"`]"
```

