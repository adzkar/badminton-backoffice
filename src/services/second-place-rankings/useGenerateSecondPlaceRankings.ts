import { useMutation } from "@tanstack/react-query";
import { secondPlaceRankingEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { SecondPlaceRanking } from "@/types/second-place-rankings";

async function generateSecondPlaceRankings(tournamentId: string): Promise<SecondPlaceRanking[]> {
  const response = await fetch(secondPlaceRankingEndpoints.generate(tournamentId), {
    method: "POST",
    headers: getAuthHeaders(),
  });

  return handleResponse<SecondPlaceRanking[]>(response);
}

export const useGenerateSecondPlaceRankings = (tournamentId: string) => {
  return useMutation({
    mutationFn: () => generateSecondPlaceRankings(tournamentId),
  });
};
