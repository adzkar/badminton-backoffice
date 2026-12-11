import { useMutation } from "@tanstack/react-query";
import { prizeConfigEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";

async function deletePrizeConfig(tournamentId: string, id: string): Promise<void> {
  const response = await fetch(prizeConfigEndpoints.delete(tournamentId, id), {
    method: "DELETE",
    headers: getAuthHeaders(),
  });

  return handleResponse<void>(response);
}

/**
 * Delete prize configuration.
 *
 * `DELETE /tournaments/{tournamentId}/prize-configs/{id}` (`prizeConfigEndpoints.delete`).
 * Returns `409` while live prize ranks hold the rank.
 * Mutation hook: the caller invalidates related queries and shows feedback in `onSuccess`
 * (see `docs/map/services.md`).
 */
export const useDeletePrizeConfig = (tournamentId: string) => {
  return useMutation({
    mutationFn: (id: string) => deletePrizeConfig(tournamentId, id),
  });
};
