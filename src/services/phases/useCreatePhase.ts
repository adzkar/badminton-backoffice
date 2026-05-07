import { useMutation } from "@tanstack/react-query";
import { phaseEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { Phase, CreatePhaseRequest } from "@/types/phases";

async function createPhase(tournamentId: string, data: CreatePhaseRequest): Promise<Phase> {
  const response = await fetch(phaseEndpoints.create(tournamentId), {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  return handleResponse<Phase>(response);
}

export const useCreatePhase = (tournamentId: string) => {
  return useMutation({
    mutationFn: (data: CreatePhaseRequest) => createPhase(tournamentId, data),
  });
};
