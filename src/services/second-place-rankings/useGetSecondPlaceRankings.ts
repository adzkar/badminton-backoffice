import { useQuery } from "@tanstack/react-query";
import { secondPlaceRankingEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { SecondPlaceRanking } from "@/types/second-place-rankings";
import { DetailResponse } from "@/types/common";

async function getSecondPlaceRankings(
  tournamentId: string,
): Promise<DetailResponse<SecondPlaceRanking[]>> {
  const response = await fetch(secondPlaceRankingEndpoints.list(tournamentId), {
    headers: getAuthHeaders(),
  });

  return handleResponse<DetailResponse<SecondPlaceRanking[]>>(response);
}

/**
 * Get second place rankings.
 *
 * `GET /tournaments/{tournamentId}/second-place-rankings` (`secondPlaceRankingEndpoints.list`).
 * Not paginated: `data` is a bare array. Query hook; it stays disabled until its id arguments are set.
 */
export const useGetSecondPlaceRankings = (tournamentId: string) => {
  return useQuery({
    queryKey: queryKeys.getSecondPlaceRankings(tournamentId),
    queryFn: () => getSecondPlaceRankings(tournamentId),
    enabled: !!tournamentId,
  });
};
