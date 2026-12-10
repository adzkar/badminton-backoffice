import { useQuery } from "@tanstack/react-query";
import { phaseEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { Phase } from "@/types/phases";
import type { DetailResponse } from "@/types/common";

async function getPhase(tournamentId: string, id: string): Promise<DetailResponse<Phase>> {
  const response = await fetch(phaseEndpoints.getById(tournamentId, id), {
    headers: getAuthHeaders(),
  });

  return handleResponse<DetailResponse<Phase>>(response);
}

/**
 * Get phase.
 *
 * `GET /tournaments/{tournamentId}/phases/{id}` (`phaseEndpoints.getById`).
 * Query hook; it stays disabled until its id arguments are set.
 */
export const useGetPhase = (tournamentId: string, id: string) => {
  return useQuery({
    queryKey: queryKeys.getPhase(tournamentId, id),
    queryFn: () => getPhase(tournamentId, id),
    enabled: !!tournamentId && !!id,
  });
};
