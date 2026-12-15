import { Button } from "@/components/button/Button";
import { useLocale, useMessages, type Locale } from "@/i18n/locale";
import { shell } from "@/i18n/messages/shell";

const LANGUAGES: { locale: Locale; short: string; name: string }[] = [
  { locale: "id", short: "ID", name: "Bahasa Indonesia" },
  { locale: "en", short: "EN", name: "English" },
];

/**
 * Header language switch: a labelled pair of toggle buttons, narrow enough for phones.
 * Each language is named in its own language.
 *
 * @example
 * <LanguageSelector />
 */
export const LanguageSelector = () => {
  const { locale, setLocale } = useLocale();
  const t = useMessages(shell);

  return (
    <div role="group" aria-label={t.language} className="flex shrink-0 gap-1">
      {LANGUAGES.map((language) => (
        <Button
          key={language.locale}
          variant={locale === language.locale ? "filled" : "outlined"}
          color="primary"
          size="small"
          aria-pressed={locale === language.locale}
          aria-label={`${language.name} (${language.short})`}
          lang={language.locale}
          onClick={() => setLocale(language.locale)}
        >
          {language.short}
        </Button>
      ))}
    </div>
  );
};
