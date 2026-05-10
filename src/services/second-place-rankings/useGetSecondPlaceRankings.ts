import { useQuery } from "@tanstack/react-query";
import { secondPlaceRankingEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { SecondPlaceRanking } from "@/types/second-place-rankings";
import { ListResponse } from "@/types/common";

async function getSecondPlaceRankings(
  tournamentId: string,
): Promise<ListResponse<SecondPlaceRanking>> {
  const response = await fetch(secondPlaceRankingEndpoints.list(tournamentId), {
    headers: getAuthHeaders(),
  });

  return handleResponse<ListResponse<SecondPlaceRanking>>(response);
}

export const useGetSecondPlaceRankings = (tournamentId: string) => {
  return useQuery({
    queryKey: queryKeys.getSecondPlaceRankings(tournamentId),
    queryFn: () => getSecondPlaceRankings(tournamentId),
    enabled: !!tournamentId,
  });
};
