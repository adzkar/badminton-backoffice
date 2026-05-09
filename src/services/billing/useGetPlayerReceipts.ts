import { useQuery } from "@tanstack/react-query";
import { billingEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { PlayerReceipt } from "@/types/billing";

// TODO: verify response format — may need ListResponse<PlayerReceipt> or DetailResponse wrapper
async function getPlayerReceipts(tournamentId: string, playerId: string): Promise<PlayerReceipt[]> {
  const response = await fetch(billingEndpoints.playerReceipts(tournamentId, playerId), {
    headers: getAuthHeaders(),
  });

  return handleResponse<PlayerReceipt[]>(response);
}

export const useGetPlayerReceipts = (tournamentId: string, playerId: string) => {
  return useQuery({
    queryKey: queryKeys.getPlayerReceipts(tournamentId, playerId),
    queryFn: () => getPlayerReceipts(tournamentId, playerId),
    enabled: !!tournamentId && !!playerId,
  });
};
