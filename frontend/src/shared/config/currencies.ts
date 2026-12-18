// Currencies a group can pick (ISO 4217). Keep in sync with CURRENCIES in
// backend/routes/v1/groups.routes.js. The names are not listed here: Intl.DisplayNames writes
// them in the language of the app.
export const CURRENCIES = [
  "PLN",
  "EUR",
  "USD",
  "GBP",
  "CZK",
  "CHF",
  "SEK",
  "NOK",
  "DKK",
  "HUF",
  "RON",
  "UAH",
] as const;

export type CurrencyCode = (typeof CURRENCIES)[number];

export const DEFAULT_CURRENCY: CurrencyCode = "PLN";

// flag-icons codes (the same icons the language picker uses); the euro gets the EU flag
export const CURRENCY_FLAGS: Record<CurrencyCode, string> = {
  PLN: "pl",
  EUR: "eu",
  USD: "us",
  GBP: "gb",
  CZK: "cz",
  CHF: "ch",
  SEK: "se",
  NOK: "no",
  DKK: "dk",
  HUF: "hu",
  RON: "ro",
  UAH: "ua",
};
