import { useMutation } from "@tanstack/react-query";
import { phaseEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { Phase } from "@/types/phases";
import type { DetailResponse } from "@/types/common";

async function restorePhase(tournamentId: string, id: string): Promise<DetailResponse<Phase>> {
  const response = await fetch(phaseEndpoints.restore(tournamentId, id), {
    method: "POST",
    headers: getAuthHeaders(),
  });

  return handleResponse<DetailResponse<Phase>>(response);
}

export const useRestorePhase = (tournamentId: string) => {
  return useMutation({
    mutationFn: (id: string) => restorePhase(tournamentId, id),
  });
};
