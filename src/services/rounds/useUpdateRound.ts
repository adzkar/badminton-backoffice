import { useMutation } from "@tanstack/react-query";
import { roundEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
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
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateRoundRequest }) =>
      updateRound(phaseId, id, data),
  });
};
