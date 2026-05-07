import { useMutation } from "@tanstack/react-query";
import { roundEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { Round } from "@/types/rounds";

async function restoreRound(phaseId: string, id: string): Promise<Round> {
  const response = await fetch(roundEndpoints.restore(phaseId, id), {
    method: "POST",
    headers: getAuthHeaders(),
  });

  return handleResponse<Round>(response);
}

export const useRestoreRound = (phaseId: string) => {
  return useMutation({
    mutationFn: (id: string) => restoreRound(phaseId, id),
  });
};
