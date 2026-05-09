import { useMutation } from "@tanstack/react-query";
import { roundEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { Round } from "@/types/rounds";
import type { DetailResponse } from "@/types/common";

async function restoreRound(phaseId: string, id: string): Promise<DetailResponse<Round>> {
  const response = await fetch(roundEndpoints.restore(phaseId, id), {
    method: "POST",
    headers: getAuthHeaders(),
  });

  return handleResponse<DetailResponse<Round>>(response);
}

export const useRestoreRound = (phaseId: string) => {
  return useMutation({
    mutationFn: (id: string) => restoreRound(phaseId, id),
  });
};
