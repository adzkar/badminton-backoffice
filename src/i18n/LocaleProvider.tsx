import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { DEFAULT_LOCALE, LocaleContext, useLocale, type Locale } from "./locale";

const STORAGE_KEY = "bo.locale";

// `localStorage` throws when the browser blocks storage; the preference is then session-only.
function readLocale(): Locale {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return saved === "id" || saved === "en" ? saved : DEFAULT_LOCALE;
  } catch {
    return DEFAULT_LOCALE;
  }
}

function saveLocale(locale: Locale) {
  try {
    window.localStorage.setItem(STORAGE_KEY, locale);
  } catch {
    // Keep the in-memory choice.
  }
}

/**
 * Holds the admin's language (default Indonesian), persists it in `localStorage` and keeps
 * `<html lang>` in step. Mounted once at the root. Changing language only re-renders.
 *
 * @example
 * <LocaleProvider><App /></LocaleProvider>
 */
export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(readLocale);

  const setLocale = useCallback((next: Locale) => {
    saveLocale(next);
    setLocaleState(next);
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const value = useMemo(() => ({ locale, setLocale }), [locale, setLocale]);

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

/**
 * Overrides the language of a subtree, for screens that are not translated yet: shared
 * components inside (including portaled dialogs and popovers) use `locale` and mark it with
 * `lang`. The saved preference is unchanged. Omit `locale` to follow the preference.
 * Add a `lang` attribute on the wrapping element for the subtree's own text.
 *
 * @example
 * <LocaleScope locale="en"><div lang="en"><UntranslatedPage /></div></LocaleScope>
 */
export function LocaleScope({ locale, children }: { locale?: Locale; children: ReactNode }) {
  const parent = useLocale();
  const value = useMemo(() => ({ ...parent, locale: locale ?? parent.locale }), [parent, locale]);

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}
