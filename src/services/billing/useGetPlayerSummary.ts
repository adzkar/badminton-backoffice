import { useQuery } from "@tanstack/react-query";
import { billingEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { BillingResponse, PlayerBillingSummary } from "@/types/billing";

async function getPlayerSummary(
  tournamentId: string,
  playerId: string,
): Promise<BillingResponse<PlayerBillingSummary>> {
  const response = await fetch(billingEndpoints.playerSummary(tournamentId, playerId), {
    headers: getAuthHeaders(),
  });

  return handleResponse<BillingResponse<PlayerBillingSummary>>(response);
}

/**
 * Get player summary.
 *
 * `GET /tournaments/{tournamentId}/billing/players/{playerId}/summary` (`billingEndpoints.playerSummary`).
 * Query hook; it stays disabled until its id arguments are set.
 */
export const useGetPlayerSummary = (tournamentId: string, playerId: string) => {
  return useQuery({
    queryKey: queryKeys.getPlayerSummary(tournamentId, playerId),
    queryFn: () => getPlayerSummary(tournamentId, playerId),
    enabled: !!tournamentId && !!playerId,
  });
};
