import { useAlertContext } from "../components/alert";
import type { AlertOptions } from "../components/alert";
import { useLocale } from "../i18n/locale";

export function useAlert() {
  const { showAlert } = useAlertContext();
  const { locale } = useLocale();

  return (options: AlertOptions) => showAlert({ lang: locale, ...options });
}
