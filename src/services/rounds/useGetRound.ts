import { useQuery } from "@tanstack/react-query";
import { roundEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { Round } from "@/types/rounds";

async function getRound(phaseId: string, id: string): Promise<Round> {
  const response = await fetch(roundEndpoints.getById(phaseId, id), {
    headers: getAuthHeaders(),
  });

  return handleResponse<Round>(response);
}

/**
 * Get round.
 *
 * `GET /phases/{phaseId}/rounds/{id}` (`roundEndpoints.getById`).
 * Query hook; it stays disabled until its id arguments are set.
 */
export const useGetRound = (phaseId: string, id: string) => {
  return useQuery({
    queryKey: queryKeys.getRound(phaseId, id),
    queryFn: () => getRound(phaseId, id),
    enabled: !!phaseId && !!id,
  });
};
