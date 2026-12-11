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

/**
 * Shows the API `message` of a failed query in the global alert, so a failed load never
 * looks like "no data".
 *
 * Wired to the `QueryCache` in `src/main.tsx`. Alerts only when the query has no data yet
 * (`query.state.data === undefined`): a failed background refetch keeps the last good data and
 * stays quiet (D-09). Skips `401` and queries with `meta: { silent: true }`.
 */
export function notifyQueryError(
  error: unknown,
  query: { state: { data: unknown }; meta?: Record<string, unknown> },
): void {
  if (query.state.data !== undefined) return;
  notifyMutationError(error, query.meta);
}
