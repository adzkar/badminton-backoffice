import { useMutation } from "@tanstack/react-query";
import { phaseEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";

async function deletePhase(tournamentId: string, id: string): Promise<void> {
  const response = await fetch(phaseEndpoints.delete(tournamentId, id), {
    method: "DELETE",
    headers: getAuthHeaders(),
  });

  return handleResponse<void>(response);
}

/**
 * Delete phase.
 *
 * `DELETE /tournaments/{tournamentId}/phases/{id}` (`phaseEndpoints.delete`).
 * Mutation hook: the caller invalidates related queries and shows feedback in `onSuccess`/`onError`
 * (see `docs/map/services.md`).
 */
export const useDeletePhase = (tournamentId: string) => {
  return useMutation({
    mutationFn: (id: string) => deletePhase(tournamentId, id),
  });
};
