import { useMutation, useQueryClient } from "@tanstack/react-query";
import { phaseEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { Phase, UpdatePhaseRequest } from "@/types/phases";

async function updatePhase(
  tournamentId: string,
  id: string,
  data: UpdatePhaseRequest,
): Promise<Phase> {
  const response = await fetch(phaseEndpoints.update(tournamentId, id), {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  return handleResponse<Phase>(response);
}

export const useUpdatePhase = (tournamentId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdatePhaseRequest }) =>
      updatePhase(tournamentId, id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.getPhases(tournamentId) });
      queryClient.invalidateQueries({
        queryKey: queryKeys.getPhase(tournamentId, variables.id),
      });
    },
  });
};
