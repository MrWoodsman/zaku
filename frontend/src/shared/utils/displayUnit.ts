import type { MessageKey, TranslateFn } from "@/i18n";

// Units are stored as Polish text ("szt.", "opak."), so the database stays the same in every
// language - only what is shown changes. Units like kg or ml read the same everywhere.
const TRANSLATED_UNITS: Record<string, MessageKey> = {
  "szt.": "shopping.units.pcs",
  "opak.": "shopping.units.pack",
};

export const displayUnit = (unit: string | null | undefined, t: TranslateFn) => {
  if (!unit) return "";
  const key = TRANSLATED_UNITS[unit];
  return key ? t(key) : unit;
};
