import { useQuery } from "@tanstack/react-query";
import { matchEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { MatchDetail } from "@/types/matches";
import type { DetailResponse } from "@/types/common";

async function getMatch(tournamentId: string, id: string): Promise<DetailResponse<MatchDetail>> {
  const response = await fetch(matchEndpoints.getById(tournamentId, id), {
    headers: getAuthHeaders(),
  });

  return handleResponse<DetailResponse<MatchDetail>>(response);
}

/**
 * Get match.
 *
 * `GET /tournaments/{tournamentId}/matches/{id}` (`matchEndpoints.getById`).
 * Query hook; it stays disabled until its id arguments are set.
 */
export const useGetMatch = (tournamentId: string, id: string) => {
  return useQuery({
    queryKey: queryKeys.getMatch(tournamentId, id),
    queryFn: () => getMatch(tournamentId, id),
    enabled: !!tournamentId && !!id,
  });
};
