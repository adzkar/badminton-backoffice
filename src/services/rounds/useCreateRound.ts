import { useMutation, useQueryClient } from "@tanstack/react-query";
import { roundEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { Round, CreateRoundRequest } from "@/types/rounds";

async function createRound(phaseId: string, data: CreateRoundRequest): Promise<Round> {
  const response = await fetch(roundEndpoints.create(phaseId), {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  return handleResponse<Round>(response);
}

export const useCreateRound = (phaseId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateRoundRequest) => createRound(phaseId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.getRounds(phaseId) });
    },
  });
};
