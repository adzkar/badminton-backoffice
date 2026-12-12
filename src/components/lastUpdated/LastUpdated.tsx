import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import classNames from "classnames";
import { useQueryClient, type QueryKey } from "@tanstack/react-query";
import { EVENT_DAY_REFETCH_MS } from "@/constants/eventDay";

interface LastUpdatedProps {
  /** Exact keys of the queries the screen shows; the oldest successful fetch wins. */
  queryKeys: QueryKey[];
  /** The screen's refetch interval; the label turns to a warning past 3× this. */
  intervalMs?: number;
  className?: string;
}

const TICK_MS = 15_000;

const formatRelative = (ageMs: number): string => {
  const minutes = Math.floor(ageMs / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? "" : "s"} ago`;
  const hours = Math.floor(minutes / 60);
  return `${hours} hour${hours === 1 ? "" : "s"} ago`;
};

const formatClock = (time: number): string =>
  new Date(time).toLocaleTimeString("en-GB", { hour12: false });

/**
 * Quiet "Last updated: 2 minutes ago" status line for event-day screens (D-09), so
 * support can ask an admin how fresh their screen is.
 *
 * Reads the query cache for `queryKeys` and uses the oldest `dataUpdatedAt` (last
 * successful fetch) among the queries that are currently mounted and have data, since
 * that bounds how stale the screen is. Shows the relative age (re-rendered every 15 s)
 * and the exact `HH:mm:ss` on a second line, visible without hover. When the data is
 * older than 3× `intervalMs` or the last refetch failed, the second line says
 * "Connection lost, retrying"; past 3× it also turns to the warning colour. It clears
 * itself on the next successful fetch.
 *
 * Pitfalls:
 * - Keys must match the screen's queries exactly (build them with the domain's
 *   `queryKeys` helpers and the same query object); unknown keys are ignored.
 * - Pass only keys for queries that poll on `intervalMs`; unpolled setup queries keep
 *   their first `dataUpdatedAt` and would leave the label permanently stale.
 * - Fixed width and height, no per-poll animation: place it in the page header so the
 *   text changing never shifts layout. Renders nothing visible until the first load.
 *
 * @example
 * <LastUpdated
 *   queryKeys={[
 *     matchQueryKeys.getMatches(tournamentId, { phase_id: phaseId, all: true }),
 *   ]}
 * />
 */
export const LastUpdated = (props: LastUpdatedProps) => {
  const { queryKeys, intervalMs = EVENT_DAY_REFETCH_MS, className } = props;
  const queryCache = useQueryClient().getQueryCache();

  // Primitive snapshot ("oldest|hasError") so unrelated cache events do not re-render.
  const keysHash = JSON.stringify(queryKeys);
  const getSnapshot = useCallback(() => {
    let oldest = 0;
    let hasError = false;
    for (const queryKey of JSON.parse(keysHash) as QueryKey[]) {
      const query = queryCache.find({ queryKey, exact: true });
      if (!query || query.getObserversCount() === 0 || !query.state.dataUpdatedAt) continue;
      oldest = oldest ? Math.min(oldest, query.state.dataUpdatedAt) : query.state.dataUpdatedAt;
      if (query.state.status === "error") hasError = true;
    }
    return `${oldest}|${hasError}`;
  }, [queryCache, keysHash]);
  const snapshot = useSyncExternalStore(
    useCallback((onChange) => queryCache.subscribe(onChange), [queryCache]),
    getSnapshot,
  );
  const [oldestText, errorText] = snapshot.split("|");
  const updatedAt = Number(oldestText);

  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), TICK_MS);
    return () => window.clearInterval(id);
  }, []);

  // A fetch newer than the last tick clamps to 0 ("just now").
  const ageMs = Math.max(0, now - updatedAt);
  const isStale = !!updatedAt && ageMs > 3 * intervalMs;
  const isRetrying = isStale || errorText === "true";

  return (
    <div
      className={classNames(
        "w-60 h-9 shrink-0 text-xs leading-[1.125rem] tabular-nums text-right whitespace-nowrap",
        isStale ? "text-[var(--color-warning)]" : "text-[var(--color-text-tertiary)]",
        className,
      )}
    >
      {updatedAt > 0 && (
        <>
          <div>Last updated: {formatRelative(ageMs)}</div>
          <div>
            at {formatClock(updatedAt)}
            {isRetrying && " · Connection lost, retrying"}
          </div>
        </>
      )}
    </div>
  );
};
