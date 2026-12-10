import { useQuery } from "@tanstack/react-query";
import { playerEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { Player, ListPlayersQuery } from "@/types/players";
import type { ListResponse } from "@/types/common";

async function getPlayers(
  tournamentId: string,
  query?: ListPlayersQuery,
): Promise<ListResponse<Player>> {
  const params = new URLSearchParams();
  if (query?.page) params.set("page", String(query.page));
  if (query?.page_size) params.set("page_size", String(query.page_size));
  if (query?.search) params.set("search", query.search);
  if (query?.include_deleted) params.set("include_deleted", String(query.include_deleted));
  if (query?.community_id) params.set("community_id", query.community_id);

  const url = `${playerEndpoints.list(tournamentId)}?${params.toString()}`;

  const response = await fetch(url, {
    headers: getAuthHeaders(),
  });

  return handleResponse<ListResponse<Player>>(response);
}

/**
 * Get players.
 *
 * `GET /tournaments/{tournamentId}/players` (`playerEndpoints.list`).
 * Query hook; it stays disabled until its id arguments are set.
 */
export const useGetPlayers = (tournamentId: string, query?: ListPlayersQuery) => {
  return useQuery({
    queryKey: queryKeys.getPlayers(tournamentId, query),
    queryFn: () => getPlayers(tournamentId, query),
    enabled: !!tournamentId,
  });
};
