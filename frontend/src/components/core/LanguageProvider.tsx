import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { Locale } from "date-fns";
import {
  DEFAULT_LANGUAGE,
  LANGUAGE_STORAGE_KEY,
  getStoredLanguage,
  localeOf,
  translate,
  type Language,
  type TranslateFn,
} from "@/i18n";
import { DATE_LOCALES } from "@/i18n/dateLocale";

export type { Language };

type LanguageProviderProps = {
  children: React.ReactNode;
};

type LanguageProviderState = {
  language: Language;
  // BCP 47 tag for Intl / toLocale* formatting, e.g. "pl-PL"
  locale: string;
  // date-fns locale for format() and the calendar's own labels
  dateLocale: Locale;
  setLanguage: (language: Language) => void;
  t: TranslateFn;
};

const initialState: LanguageProviderState = {
  language: DEFAULT_LANGUAGE,
  locale: localeOf(DEFAULT_LANGUAGE),
  dateLocale: DATE_LOCALES[DEFAULT_LANGUAGE],
  setLanguage: () => null,
  t: (key) => translate(DEFAULT_LANGUAGE, key),
};

const LanguageProviderContext = createContext<LanguageProviderState>(initialState);

export function LanguageProvider({ children }: LanguageProviderProps) {
  const [language, setLanguageState] = useState<Language>(getStoredLanguage);

  // Screen readers and the browser's own UI (spellcheck, hyphenation) follow <html lang>
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const setLanguage = useCallback((next: Language) => {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, next);
    setLanguageState(next);
  }, []);

  const t = useCallback<TranslateFn>((key, vars) => translate(language, key, vars), [language]);

  const value = useMemo(
    () => ({
      language,
      locale: localeOf(language),
      dateLocale: DATE_LOCALES[language],
      setLanguage,
      t,
    }),
    [language, setLanguage, t],
  );

  return (
    <LanguageProviderContext.Provider value={value}>
      {children}
    </LanguageProviderContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useLanguage = () => {
  const context = useContext(LanguageProviderContext);
  if (context === undefined) throw new Error("useLanguage must be used within a LanguageProvider");
  return context;
};
