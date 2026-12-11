import { useMutation } from "@tanstack/react-query";
import { roundEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { Round, UpdateRoundRequest } from "@/types/rounds";
import type { DetailResponse } from "@/types/common";

async function updateRound(
  phaseId: string,
  id: string,
  data: UpdateRoundRequest,
): Promise<DetailResponse<Round>> {
  const response = await fetch(roundEndpoints.update(phaseId, id), {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  return handleResponse<DetailResponse<Round>>(response);
}

/**
 * Update round.
 *
 * `PUT /phases/{phaseId}/rounds/{id}` (`roundEndpoints.update`).
 * Mutation hook: the caller invalidates related queries and shows feedback in `onSuccess`/`onError`
 * (see `docs/map/services.md`).
 */
export const useUpdateRound = (phaseId: string) => {
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateRoundRequest }) =>
      updateRound(phaseId, id, data),
  });
};
