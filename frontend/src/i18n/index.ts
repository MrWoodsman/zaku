import { pl } from "./locales/pl";
import { en } from "./locales/en";
import { SERVER_CODES, SERVER_MESSAGES } from "./serverMessages";

// Lightweight i18n, no dependency. How to use it:
//
//   const { t } = useLanguage();
//   t("nav.lists")                          -> "Listy" / "Lists"
//   t("deposit.expiresIn", { days: 3 })     -> "{days}" placeholders are filled from the 2nd argument
//   t("lists.itemCount", { count: 5 })      -> plural forms (see PluralForms) picked by `count`
//
// Adding a language: add its code to LANGUAGES, create locales/<code>/ with the same shape as
// locales/pl, and register it in MESSAGES below. Adding a module: add a locales/<lang>/<module>.json
// file per language and add it to that language's index.ts. A missing key falls back to
// Polish (the source language), then to the key itself, so nothing ever renders empty.

export type Language = "pl" | "en";

export const LANGUAGES: { code: Language; flag: string; label: string; locale: string }[] = [
  { code: "pl", flag: "pl", label: "Polski", locale: "pl-PL" },
  { code: "en", flag: "gb", label: "English", locale: "en-GB" },
];

export const DEFAULT_LANGUAGE: Language = "pl";

// A message that changes with a number. Polish needs one / few / many / other, English only
// one / other - `other` is required everywhere and is the fallback for a missing form.
export interface PluralForms {
  zero?: string;
  one?: string;
  two?: string;
  few?: string;
  many?: string;
  other: string;
}

// Same keys as the Polish dictionary, but plural entries may use that language's own forms
type Shape<T> = T extends string
  ? string
  : T extends { other: string }
    ? PluralForms
    : { [K in keyof T]: Shape<T[K]> };

export type Messages = typeof pl;
export type LocaleMessages = Shape<Messages>;

type KeyPaths<T, Prefix extends string = ""> = {
  [K in keyof T & string]: T[K] extends string | { other: string }
    ? `${Prefix}${K}`
    : KeyPaths<T[K], `${Prefix}${K}.`>;
}[keyof T & string];

export type MessageKey = KeyPaths<Messages>;
export type TranslateVars = Record<string, string | number>;
export type TranslateFn = (key: MessageKey, vars?: TranslateVars) => string;

const MESSAGES: Record<Language, LocaleMessages> = { pl, en };

type Entry = string | PluralForms | { [key: string]: Entry };

function lookup(tree: unknown, key: string): string | PluralForms | undefined {
  let node = tree as Entry | undefined;
  for (const part of key.split(".")) {
    if (typeof node !== "object" || node === null) return undefined;
    node = (node as Record<string, Entry>)[part];
  }
  if (typeof node === "string") return node;
  if (typeof node === "object" && node !== null && typeof (node as PluralForms).other === "string") {
    return node as PluralForms;
  }
  return undefined;
}

const pluralRules: Partial<Record<Language, Intl.PluralRules>> = {};

export function translate(language: Language, key: MessageKey, vars?: TranslateVars): string {
  const entry = lookup(MESSAGES[language], key) ?? lookup(MESSAGES[DEFAULT_LANGUAGE], key);
  if (entry === undefined) return key;

  let text: string;
  if (typeof entry === "string") {
    text = entry;
  } else {
    const rules = (pluralRules[language] ??= new Intl.PluralRules(
      LANGUAGES.find((l) => l.code === language)?.locale,
    ));
    const count = Number(vars?.count ?? 0);
    text = entry[rules.select(count)] ?? entry.other;
  }

  if (!vars) return text;
  return text.replace(/\{(\w+)\}/g, (placeholder, name: string) =>
    name in vars ? String(vars[name]) : placeholder,
  );
}

export const localeOf = (language: Language) =>
  LANGUAGES.find((l) => l.code === language)?.locale ?? "pl-PL";

// --- For code that is not a React component (api/*, hooks, toasts) --------------------------

export const LANGUAGE_STORAGE_KEY = "shopping-list-language";

// A fresh install starts in English (and offers the choice on its first screen). Someone who used
// the app before never had to pick Polish, so nothing is stored for them - they keep it. The
// result is saved, so finishing the onboarding doesn't turn a new user into an "old" one.
export function getStoredLanguage(): Language {
  try {
    const stored = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (LANGUAGES.some((language) => language.code === stored)) return stored as Language;
    const first = localStorage.getItem("has-seen-onboarding") ? DEFAULT_LANGUAGE : "en";
    localStorage.setItem(LANGUAGE_STORAGE_KEY, first);
    return first;
  } catch {
    return DEFAULT_LANGUAGE;
  }
}

// translate() in the language chosen right now. Components should use useLanguage().t instead
// so they re-render when the language changes.
export const tNow: TranslateFn = (key, vars) => translate(getStoredLanguage(), key, vars);

// Text for an error the backend answered with: pass the parsed response body ({ code, message,
// params }). The backend speaks Polish only, so in another language the `code` picks the
// translation (the Polish message is matched as a fallback for a body without a code), and
// `fallbackKey` is used for anything unknown. Polish keeps showing the server's own wording.
export function apiErrorMessage(body: unknown, fallbackKey: MessageKey): string {
  const language = getStoredLanguage();
  const { code, message, params } = (
    typeof body === "string" ? { message: body } : (body ?? {})
  ) as { code?: unknown; message?: unknown; params?: TranslateVars };

  if (typeof message === "string" && message && language === DEFAULT_LANGUAGE) return message;

  if (language !== DEFAULT_LANGUAGE && typeof code === "string" && code in SERVER_CODES) {
    return translate(language, SERVER_CODES[code], params);
  }

  if (typeof message === "string" && message) {
    for (const { match, key, vars } of SERVER_MESSAGES) {
      const result = typeof match === "string" ? (match === message ? [] : null) : match.exec(message);
      if (result) return translate(language, key, vars?.(result as string[]));
    }
  }

  return translate(language, fallbackKey);
}
