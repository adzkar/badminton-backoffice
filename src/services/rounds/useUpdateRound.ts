import { useMutation, useQueryClient } from "@tanstack/react-query";
import { roundEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { Round, UpdateRoundRequest } from "@/types/rounds";

async function updateRound(phaseId: string, id: string, data: UpdateRoundRequest): Promise<Round> {
  const response = await fetch(roundEndpoints.update(phaseId, id), {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  return handleResponse<Round>(response);
}

export const useUpdateRound = (phaseId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateRoundRequest }) =>
      updateRound(phaseId, id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.getRounds(phaseId) });
      queryClient.invalidateQueries({
        queryKey: queryKeys.getRound(phaseId, variables.id),
      });
    },
  });
};
