import { useMutation, useQueryClient } from "@tanstack/react-query";
import { phaseEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { Phase } from "@/types/phases";

async function restorePhase(tournamentId: string, id: string): Promise<Phase> {
  const response = await fetch(phaseEndpoints.restore(tournamentId, id), {
    method: "POST",
    headers: getAuthHeaders(),
  });

  return handleResponse<Phase>(response);
}

export const useRestorePhase = (tournamentId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => restorePhase(tournamentId, id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.getPhases(tournamentId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.getPhase(tournamentId, id) });
    },
  });
};
