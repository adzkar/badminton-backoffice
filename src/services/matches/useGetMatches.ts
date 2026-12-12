import { useQuery } from "@tanstack/react-query";
import { EVENT_DAY_REFETCH_MS } from "@/constants/eventDay";
import { matchEndpoints } from "@/services/endpoints";
import { fetchAllPages, getAuthHeaders, handleResponse, MAX_PAGE_SIZE } from "../utils";
import { queryKeys } from "./queryKeys";
import type { MatchListItem, ListMatchesQuery } from "@/types/matches";
import type { ListResponse } from "@/types/common";

async function getMatches(
  tournamentId: string,
  query?: ListMatchesQuery,
): Promise<ListResponse<MatchListItem>> {
  if (query?.all)
    return fetchAllPages((page) =>
      getMatches(tournamentId, { ...query, all: false, page, page_size: MAX_PAGE_SIZE }),
    );
  const params = new URLSearchParams();
  if (query?.page) params.set("page", String(query.page));
  if (query?.page_size) params.set("page_size", String(query.page_size));
  if (query?.phase_id) params.set("phase_id", query.phase_id);
  if (query?.round_id) params.set("round_id", query.round_id);
  if (query?.status) params.set("status", query.status);
  if (query?.court_id) params.set("court_id", query.court_id);
  if (query?.pair_id) params.set("pair_id", query.pair_id);
  if (query?.player_id) params.set("player_id", query.player_id);
  if (query?.community_id) params.set("community_id", query.community_id);
  if (query?.date) params.set("date", query.date);

  const url = `${matchEndpoints.list(tournamentId)}?${params.toString()}`;

  const response = await fetch(url, {
    headers: getAuthHeaders(),
  });

  return handleResponse<ListResponse<MatchListItem>>(response);
}

/**
 * Get matches.
 *
 * `GET /tournaments/{tournamentId}/matches` (`matchEndpoints.list`).
 * Query hook; it stays disabled until its id arguments are set.
 *
 * `options.live` (event-day screens only) polls every `EVENT_DAY_REFETCH_MS` while the
 * tab is visible and keeps the previous list (same tournament only) as placeholder data
 * while a new phase/filter loads, so gate loading UI on `isLoading`, never `isFetching`.
 * Polling pauses while a first load keeps failing, so the global error alert does not
 * repeat every interval; failed background polls keep the last data without alerting.
 */
export const useGetMatches = (
  tournamentId: string,
  query?: ListMatchesQuery,
  options?: { live?: boolean },
) => {
  const live = !!options?.live;
  return useQuery({
    queryKey: queryKeys.getMatches(tournamentId, query),
    queryFn: () => getMatches(tournamentId, query),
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
