import { useQuery } from "@tanstack/react-query";
import { playerRegistrationEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { TournamentPlayer, ListTournamentPlayersQuery } from "@/types/player-registration";
import type { ListResponse } from "@/types/common";

async function getTournamentPlayers(
  tournamentId: string,
  query?: ListTournamentPlayersQuery,
): Promise<ListResponse<TournamentPlayer>> {
  const params = new URLSearchParams();
  if (query?.page) params.set("page", String(query.page));
  if (query?.page_size) params.set("page_size", String(query.page_size));
  if (query?.search) params.set("search", query.search);
  if (query?.include_deleted) params.set("include_deleted", String(query.include_deleted));

  const url = `${playerRegistrationEndpoints.list(tournamentId)}?${params.toString()}`;

  const response = await fetch(url, {
    headers: getAuthHeaders(),
  });

  return handleResponse<ListResponse<TournamentPlayer>>(response);
}

/**
 * Get tournament players.
 *
 * `GET /tournaments/{tournamentId}/player-registrations` (`playerRegistrationEndpoints.list`).
 * Query hook; it stays disabled until its id arguments are set.
 */
export const useGetTournamentPlayers = (
  tournamentId: string,
  query?: ListTournamentPlayersQuery,
) => {
  return useQuery({
    queryKey: queryKeys.getTournamentPlayers(tournamentId, query),
    queryFn: () => getTournamentPlayers(tournamentId, query),
    enabled: !!tournamentId,
  });
};
