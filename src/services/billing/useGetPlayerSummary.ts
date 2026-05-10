import { useQuery } from "@tanstack/react-query";
import { billingEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { PlayerBillingSummary } from "@/types/billing";

// TODO: verify response format — may need DetailResponse<PlayerBillingSummary> wrapper
async function getPlayerSummary(
  tournamentId: string,
  playerId: string,
): Promise<PlayerBillingSummary> {
  const response = await fetch(billingEndpoints.playerSummary(tournamentId, playerId), {
    headers: getAuthHeaders(),
  });

  return handleResponse<PlayerBillingSummary>(response);
}

export const useGetPlayerSummary = (tournamentId: string, playerId: string) => {
  return useQuery({
    queryKey: queryKeys.getPlayerSummary(tournamentId, playerId),
    queryFn: () => getPlayerSummary(tournamentId, playerId),
    enabled: !!tournamentId && !!playerId,
  });
};
