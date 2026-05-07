import { useQuery } from "@tanstack/react-query";
import { phaseEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { Phase } from "@/types/phases";

async function getPhase(tournamentId: string, id: string): Promise<Phase> {
  const response = await fetch(phaseEndpoints.getById(tournamentId, id), {
    headers: getAuthHeaders(),
  });

  return handleResponse<Phase>(response);
}

export const useGetPhase = (tournamentId: string, id: string) => {
  return useQuery({
    queryKey: queryKeys.getPhase(tournamentId, id),
    queryFn: () => getPhase(tournamentId, id),
    enabled: !!tournamentId && !!id,
  });
};
