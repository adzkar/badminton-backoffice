import { useQuery } from "@tanstack/react-query";
import { billingEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { PlayerOutstanding } from "@/types/billing";

// TODO: verify response format — may need DetailResponse<PlayerOutstanding> wrapper
async function getPlayerOutstanding(
  tournamentId: string,
  playerId: string,
): Promise<PlayerOutstanding> {
  const response = await fetch(billingEndpoints.playerOutstanding(tournamentId, playerId), {
    headers: getAuthHeaders(),
  });

  return handleResponse<PlayerOutstanding>(response);
}

export const useGetPlayerOutstanding = (tournamentId: string, playerId: string) => {
  return useQuery({
    queryKey: queryKeys.getPlayerOutstanding(tournamentId, playerId),
    queryFn: () => getPlayerOutstanding(tournamentId, playerId),
    enabled: !!tournamentId && !!playerId,
  });
};
