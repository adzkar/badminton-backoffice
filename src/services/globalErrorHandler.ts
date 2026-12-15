import { emitAlert } from "@/utils/alertEmitter";
import { ApiError } from "./errorHandler";

/**
 * Shows the API `message` of a failed query or mutation in the global alert.
 *
 * Shared by the `QueryCache` and `MutationCache` handlers in `src/main.tsx`.
 * Skips `401` (handled by `setupUnauthorizedHandler`) and operations that set
 * `meta: { silent: true }` on their query or mutation options (custom error UI, e.g. login).
 */
export function notifyApiError(error: unknown, meta?: Record<string, unknown>): void {
  if (meta?.silent) return;
  if (error instanceof ApiError && error.statusCode === 401) return;
  const message = error instanceof Error && error.message ? error.message : "Something went wrong";
  // API messages are English whatever the interface language.
  emitAlert({ severity: "error", message, lang: "en" });
}

/**
 * Shows the API `message` of a failed query in the global alert, so a failed load never
 * looks like "no data".
 *
 * Wired to the `QueryCache` in `src/main.tsx`. Alerts when the query has no data yet
 * (`query.state.data === undefined`) or when an infinite query fails to load another page:
 * both are user-visible foreground loads. A failed background refetch keeps the last good
 * data and stays quiet (D-09). Skips `401` and queries with `meta: { silent: true }`.
 */
export function notifyQueryError(
  error: unknown,
  query: {
    state: {
      data: unknown;
      fetchMeta?: { fetchMore?: { direction?: string } } | null;
    };
    meta?: Record<string, unknown>;
  },
): void {
  const isPageFetchError = query.state.fetchMeta?.fetchMore !== undefined;
  if (query.state.data !== undefined && !isPageFetchError) return;
  notifyApiError(error, query.meta);
}
