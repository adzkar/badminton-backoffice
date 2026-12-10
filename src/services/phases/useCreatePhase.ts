import { useMutation } from "@tanstack/react-query";
import { phaseEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { Phase, CreatePhaseRequest } from "@/types/phases";
import type { DetailResponse } from "@/types/common";

async function createPhase(
  tournamentId: string,
  data: CreatePhaseRequest,
): Promise<DetailResponse<Phase>> {
  const response = await fetch(phaseEndpoints.create(tournamentId), {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  return handleResponse<DetailResponse<Phase>>(response);
}

/**
 * Create phase.
 *
 * `POST /tournaments/{tournamentId}/phases` (`phaseEndpoints.create`).
 * Mutation hook: the caller invalidates related queries and shows feedback in `onSuccess`/`onError`
 * (see `docs/map/services.md`).
 */
export const useCreatePhase = (tournamentId: string) => {
  return useMutation({
    mutationFn: (data: CreatePhaseRequest) => createPhase(tournamentId, data),
  });
};
