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

/**
 * Restore phase.
 *
 * `POST /tournaments/{tournamentId}/phases/{id}/restore` (`phaseEndpoints.restore`).
 * Mutation hook: the caller invalidates related queries and shows feedback in `onSuccess`/`onError`
 * (see `docs/map/services.md`).
 */
export const useRestorePhase = (tournamentId: string) => {
  return useMutation({
    mutationFn: (id: string) => restorePhase(tournamentId, id),
  });
};
