import { useMutation } from "@tanstack/react-query";
import { phaseEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { Phase, UpdatePhaseRequest } from "@/types/phases";
import type { DetailResponse } from "@/types/common";

async function updatePhase(
  tournamentId: string,
  id: string,
  data: UpdatePhaseRequest,
): Promise<DetailResponse<Phase>> {
  const response = await fetch(phaseEndpoints.update(tournamentId, id), {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  return handleResponse<DetailResponse<Phase>>(response);
}

/**
 * Update phase.
 *
 * `PUT /tournaments/{tournamentId}/phases/{id}` (`phaseEndpoints.update`).
 * Mutation hook: the caller invalidates related queries and shows feedback in `onSuccess`/`onError`
 * (see `docs/map/services.md`).
 */
export const useUpdatePhase = (tournamentId: string) => {
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdatePhaseRequest }) =>
      updatePhase(tournamentId, id, data),
  });
};
