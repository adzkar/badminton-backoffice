import { useQuery } from "@tanstack/react-query";
import { billingEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { PlayerOutstanding } from "@/types/billing";
import { DetailResponse } from "@/types/common";

async function getPlayerOutstanding(
  tournamentId: string,
  playerId: string,
): Promise<DetailResponse<PlayerOutstanding>> {
  const response = await fetch(billingEndpoints.playerOutstanding(tournamentId, playerId), {
    headers: getAuthHeaders(),
  });

  return handleResponse<DetailResponse<PlayerOutstanding>>(response);
}

/**
 * Get player outstanding.
 *
 * `GET /tournaments/{tournamentId}/billing/players/{playerId}/outstanding` (`billingEndpoints.playerOutstanding`).
 * Query hook; it stays disabled until its id arguments are set.
 */
export const useGetPlayerOutstanding = (tournamentId: string, playerId: string) => {
  return useQuery({
    queryKey: queryKeys.getPlayerOutstanding(tournamentId, playerId),
    queryFn: () => getPlayerOutstanding(tournamentId, playerId),
    enabled: !!tournamentId && !!playerId,
  });
};
