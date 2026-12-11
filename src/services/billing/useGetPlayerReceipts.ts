import { useQuery } from "@tanstack/react-query";
import { billingEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { BillingResponse, PlayerReceipt } from "@/types/billing";

async function getPlayerReceipts(
  tournamentId: string,
  playerId: string,
): Promise<BillingResponse<PlayerReceipt>> {
  const response = await fetch(billingEndpoints.playerReceipts(tournamentId, playerId), {
    headers: getAuthHeaders(),
  });

  return handleResponse<BillingResponse<PlayerReceipt>>(response);
}

/**
 * Get player receipts.
 *
 * `GET /tournaments/{tournamentId}/billing/players/{playerId}/receipts` (`billingEndpoints.playerReceipts`).
 * Query hook; it stays disabled until its id arguments are set.
 */
export const useGetPlayerReceipts = (tournamentId: string, playerId: string) => {
  return useQuery({
    queryKey: queryKeys.getPlayerReceipts(tournamentId, playerId),
    queryFn: () => getPlayerReceipts(tournamentId, playerId),
    enabled: !!tournamentId && !!playerId,
  });
};
