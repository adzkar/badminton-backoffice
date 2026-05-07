import { useMutation } from "@tanstack/react-query";
import { roundEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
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
  return useMutation({
    mutationFn: (data: CreateRoundRequest) => createRound(phaseId, data),
  });
};
