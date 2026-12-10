import { useMutation } from "@tanstack/react-query";
import { secondPlaceRankingEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { SecondPlaceRanking } from "@/types/second-place-rankings";
import { DetailResponse } from "@/types/common";

async function generateSecondPlaceRankings(
  tournamentId: string,
): Promise<DetailResponse<SecondPlaceRanking[]>> {
  const response = await fetch(secondPlaceRankingEndpoints.generate(tournamentId), {
    method: "POST",
    headers: getAuthHeaders(),
  });

  return handleResponse<DetailResponse<SecondPlaceRanking[]>>(response);
}

/**
 * Generate second place rankings.
 *
 * `POST /tournaments/{tournamentId}/second-place-rankings/generate` (`secondPlaceRankingEndpoints.generate`).
 * Mutation hook: the caller invalidates related queries and shows feedback in `onSuccess`/`onError`
 * (see `docs/map/services.md`).
 */
export const useGenerateSecondPlaceRankings = (tournamentId: string) => {
  return useMutation({
    mutationFn: () => generateSecondPlaceRankings(tournamentId),
  });
};
