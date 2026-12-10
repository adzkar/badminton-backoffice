import { useQuery } from "@tanstack/react-query";
import { playerPairEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { PlayerPair } from "@/types/player-pairs";
import type { DetailResponse } from "@/types/common";

async function getPlayerPair(
  tournamentId: string,
  id: string,
): Promise<DetailResponse<PlayerPair>> {
  const response = await fetch(playerPairEndpoints.getById(tournamentId, id), {
    headers: getAuthHeaders(),
  });

  return handleResponse<DetailResponse<PlayerPair>>(response);
}

/**
 * Get player pair.
 *
 * `GET /tournaments/{tournamentId}/player-pairs/{id}` (`playerPairEndpoints.getById`).
 * Query hook; it stays disabled until its id arguments are set.
 */
export const useGetPlayerPair = (tournamentId: string, id: string) => {
  return useQuery({
    queryKey: queryKeys.getPlayerPair(tournamentId, id),
    queryFn: () => getPlayerPair(tournamentId, id),
    enabled: !!tournamentId && !!id,
  });
};
