import { useQuery } from "@tanstack/react-query";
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
 */
export const useGetMatches = (tournamentId: string, query?: ListMatchesQuery) => {
  return useQuery({
    queryKey: queryKeys.getMatches(tournamentId, query),
    queryFn: () => getMatches(tournamentId, query),
    enabled: !!tournamentId,
  });
};
