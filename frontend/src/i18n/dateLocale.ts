import type { Locale } from "date-fns";
import { enGB, pl } from "date-fns/locale";
import type { Language } from ".";

// date-fns needs its own locale objects (month and weekday names for format())
export const DATE_LOCALES: Record<Language, Locale> = { pl, en: enGB };
