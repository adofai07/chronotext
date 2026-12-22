import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { loadLocale, saveLocale } from "../utils/storage";
import { STRINGS, type Locale, type Strings } from "./strings";

interface LocaleState {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: Strings;
}

const LocaleContext = createContext<LocaleState>({ locale: "en", setLocale: () => {}, t: STRINGS.en });

/** The viewer's interface language: the one they chose, else the one their browser prefers, among those with works (else English). */
export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setState] = useState<Locale>(loadLocale);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const setLocale = useCallback((next: Locale) => {
    saveLocale(next);
    setState(next);
  }, []);

  const value = useMemo(() => ({ locale, setLocale, t: STRINGS[locale] }), [locale, setLocale]);
  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale(): LocaleState {
  return useContext(LocaleContext);
}
