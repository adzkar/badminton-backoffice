import { useAlertContext } from "../components/alert";
import type { AlertOptions } from "../components/alert";

export function useAlert() {
  const { showAlert } = useAlertContext();

  return (options: AlertOptions) => showAlert(options);
}
