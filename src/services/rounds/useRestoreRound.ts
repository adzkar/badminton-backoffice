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

/**
 * Restore round.
 *
 * `POST /phases/{phaseId}/rounds/{id}/restore` (`roundEndpoints.restore`).
 * Mutation hook: the caller invalidates related queries and shows feedback in `onSuccess`/`onError`
 * (see `docs/map/services.md`).
 */
export const useRestoreRound = (phaseId: string) => {
  return useMutation({
    mutationFn: (id: string) => restoreRound(phaseId, id),
  });
};
