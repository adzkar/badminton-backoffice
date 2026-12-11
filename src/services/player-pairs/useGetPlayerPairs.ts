import { useQuery } from "@tanstack/react-query";
import { playerPairEndpoints } from "@/services/endpoints";
import { fetchAllPages, getAuthHeaders, handleResponse, MAX_PAGE_SIZE } from "../utils";
import { queryKeys } from "./queryKeys";
import type { PlayerPair, ListPlayerPairsQuery } from "@/types/player-pairs";
import type { ListResponse } from "@/types/common";

async function getPlayerPairs(
  tournamentId: string,
  query?: ListPlayerPairsQuery,
): Promise<ListResponse<PlayerPair>> {
  if (query?.all)
    return fetchAllPages((page) =>
      getPlayerPairs(tournamentId, { ...query, all: false, page, page_size: MAX_PAGE_SIZE }),
    );
  const params = new URLSearchParams();
  if (query?.page) params.set("page", String(query.page));
  if (query?.page_size) params.set("page_size", String(query.page_size));
  if (query?.search) params.set("search", query.search);
  if (query?.include_deleted) params.set("include_deleted", String(query.include_deleted));
  if (query?.community_id) params.set("community_id", query.community_id);

  const url = `${playerPairEndpoints.list(tournamentId)}?${params.toString()}`;

  const response = await fetch(url, {
    headers: getAuthHeaders(),
  });

  return handleResponse<ListResponse<PlayerPair>>(response);
}

/**
 * Get player pairs.
 *
 * `GET /tournaments/{tournamentId}/player-pairs` (`playerPairEndpoints.list`).
 * Query hook; it stays disabled until its id arguments are set.
 */
export const useGetPlayerPairs = (tournamentId: string, query?: ListPlayerPairsQuery) => {
  return useQuery({
    queryKey: queryKeys.getPlayerPairs(tournamentId, query),
    queryFn: () => getPlayerPairs(tournamentId, query),
    enabled: !!tournamentId,
  });
};
