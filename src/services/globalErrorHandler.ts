import { emitAlert } from "@/utils/alertEmitter";
import { ApiError } from "./errorHandler";

/**
 * Shows the API `message` of a failed mutation in the global alert.
 *
 * Wired to the `MutationCache` in `src/main.tsx`; it runs before any local `onError`.
 * Skips `401` (handled by `setupUnauthorizedHandler`) and mutations that set
 * `meta: { silent: true }` on their `useMutation` options (custom error UI, e.g. login).
 */
export function notifyMutationError(error: unknown, meta?: Record<string, unknown>): void {
  if (meta?.silent) return;
  if (error instanceof ApiError && error.statusCode === 401) return;
  const message = error instanceof Error && error.message ? error.message : "Something went wrong";
  emitAlert({ severity: "error", message });
}
