import { useQuery } from "@tanstack/react-query";
import { prizeRankEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { PrizeRank } from "@/types/prize";
import type { DetailResponse } from "@/types/common";

async function getPrizeRank(tournamentId: string, id: string): Promise<DetailResponse<PrizeRank>> {
  const response = await fetch(prizeRankEndpoints.getById(tournamentId, id), {
    headers: getAuthHeaders(),
  });

  return handleResponse<DetailResponse<PrizeRank>>(response);
}

/**
 * Get one prize rank.
 *
 * `GET /tournaments/{tournamentId}/prize-ranks/{id}` (`prizeRankEndpoints.getById`).
 * Query hook; it stays disabled until its id arguments are set. Unpaid rows show live amounts.
 */
export const useGetPrizeRank = (tournamentId: string, id: string) => {
  return useQuery({
    queryKey: queryKeys.getPrizeRank(tournamentId, id),
    queryFn: () => getPrizeRank(tournamentId, id),
    enabled: !!tournamentId && !!id,
  });
};
