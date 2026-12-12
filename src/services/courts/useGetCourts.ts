import { useQuery } from "@tanstack/react-query";
import { EVENT_DAY_REFETCH_MS } from "@/constants/eventDay";
import { courtEndpoints } from "@/services/endpoints";
import { fetchAllPages, getAuthHeaders, handleResponse, MAX_PAGE_SIZE } from "../utils";
import { queryKeys } from "./queryKeys";
import type { Court, ListCourtsQuery } from "@/types/courts";
import type { ListResponse } from "@/types/common";

async function getCourts(
  tournamentId: string,
  query?: ListCourtsQuery,
): Promise<ListResponse<Court>> {
  if (query?.all)
    return fetchAllPages((page) =>
      getCourts(tournamentId, { ...query, all: false, page, page_size: MAX_PAGE_SIZE }),
    );
  const params = new URLSearchParams();
  if (query?.page) params.set("page", String(query.page));
  if (query?.page_size) params.set("page_size", String(query.page_size));
  if (query?.search) params.set("search", query.search);
  if (query?.include_deleted) params.set("include_deleted", String(query.include_deleted));

  const url = `${courtEndpoints.list(tournamentId)}?${params.toString()}`;

  const response = await fetch(url, {
    headers: getAuthHeaders(),
  });

  return handleResponse<ListResponse<Court>>(response);
}

/**
 * Get courts.
 *
 * `GET /tournaments/{tournamentId}/courts` (`courtEndpoints.list`).
 * Query hook; it stays disabled until its id arguments are set.
 *
 * `options.live` (event-day screens only) polls every `EVENT_DAY_REFETCH_MS` while the
 * tab is visible and keeps the previous list (same tournament only) as placeholder data
 * while a new query loads, so gate loading UI on `isLoading`, never `isFetching`.
 * Polling pauses while a first load keeps failing, so the global error alert does not
 * repeat every interval; failed background polls keep the last data without alerting.
 */
export const useGetCourts = (
  tournamentId: string,
  query?: ListCourtsQuery,
  options?: { live?: boolean },
) => {
  const live = !!options?.live;
  return useQuery({
    queryKey: queryKeys.getCourts(tournamentId, query),
    queryFn: () => getCourts(tournamentId, query),
    enabled: !!tournamentId,
    refetchInterval: live
      ? (q) =>
          q.state.status === "error" && q.state.data === undefined ? false : EVENT_DAY_REFETCH_MS
      : false,
    placeholderData: live
      ? (previousData, previousQuery) =>
          previousQuery?.queryKey[1] === tournamentId ? previousData : undefined
      : undefined,
  });
};
