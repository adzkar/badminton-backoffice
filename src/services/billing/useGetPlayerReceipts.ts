import { useQuery } from "@tanstack/react-query";
import { billingEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { PlayerReceipt } from "@/types/billing";
import { DetailResponse } from "@/types/common";

async function getPlayerReceipts(
  tournamentId: string,
  playerId: string,
): Promise<DetailResponse<PlayerReceipt>> {
  const response = await fetch(billingEndpoints.playerReceipts(tournamentId, playerId), {
    headers: getAuthHeaders(),
  });

  return handleResponse<DetailResponse<PlayerReceipt>>(response);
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
