import { createContext, useContext } from "react";

export type Locale = "id" | "en";

export const DEFAULT_LOCALE: Locale = "id";

/** BCP 47 tag for `Intl` and `toLocale*` formatting. */
export const INTL_LOCALE: Record<Locale, string> = { id: "id-ID", en: "en-GB" };

export const LocaleContext = createContext<{ locale: Locale; setLocale: (locale: Locale) => void }>(
  {
    locale: DEFAULT_LOCALE,
    setLocale: () => {},
  },
);

/** Current locale of the surrounding scope and the setter for the saved preference. */
export const useLocale = () => useContext(LocaleContext);

/**
 * Pick the current locale's dictionary from a namespace file in `./messages`.
 * Keep one file per namespace, each exporting `{ id, en }` with identical shapes.
 */
export function useMessages<T>(namespace: Record<Locale, T>): T {
  return namespace[useLocale().locale];
}
