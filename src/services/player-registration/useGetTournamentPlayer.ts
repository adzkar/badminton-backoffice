import { useQuery } from "@tanstack/react-query";
import { playerRegistrationEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { TournamentPlayerDetail } from "@/types/player-registration";
import type { DetailResponse } from "@/types/common";

async function getTournamentPlayer(
  tournamentId: string,
  playerId: string,
): Promise<DetailResponse<TournamentPlayerDetail>> {
  const response = await fetch(playerRegistrationEndpoints.getById(tournamentId, playerId), {
    headers: getAuthHeaders(),
  });

  return handleResponse<DetailResponse<TournamentPlayerDetail>>(response);
}

/**
 * Get tournament player.
 *
 * `GET /tournaments/{tournamentId}/player-registrations/{playerId}` (`playerRegistrationEndpoints.getById`).
 * Query hook; it stays disabled until its id arguments are set.
 */
export const useGetTournamentPlayer = (tournamentId: string, playerId: string) => {
  return useQuery({
    queryKey: queryKeys.getTournamentPlayer(tournamentId, playerId),
    queryFn: () => getTournamentPlayer(tournamentId, playerId),
    enabled: !!tournamentId && !!playerId,
  });
};
