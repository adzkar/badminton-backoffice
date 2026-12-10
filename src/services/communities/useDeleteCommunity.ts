import { useMutation } from "@tanstack/react-query";
import { communityEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";

async function deleteCommunity(tournamentId: string, id: string): Promise<void> {
  const response = await fetch(communityEndpoints.delete(tournamentId, id), {
    method: "DELETE",
    headers: getAuthHeaders(),
  });

  return handleResponse<void>(response);
}

/**
 * Delete community.
 *
 * `DELETE /tournaments/{tournamentId}/communities/{id}` (`communityEndpoints.delete`).
 * Mutation hook: the caller invalidates related queries and shows feedback in `onSuccess`/`onError`
 * (see `docs/map/services.md`).
 */
export const useDeleteCommunity = (tournamentId: string) => {
  return useMutation({
    mutationFn: (id: string) => deleteCommunity(tournamentId, id),
  });
};
