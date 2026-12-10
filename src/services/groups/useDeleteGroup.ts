import { useMutation } from "@tanstack/react-query";
import { groupEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";

async function deleteGroup(tournamentId: string, id: string): Promise<void> {
  const response = await fetch(groupEndpoints.delete(tournamentId, id), {
    method: "DELETE",
    headers: getAuthHeaders(),
  });

  return handleResponse<void>(response);
}

/**
 * Delete group.
 *
 * `DELETE /tournaments/{tournamentId}/groups/{id}` (`groupEndpoints.delete`).
 * Mutation hook: the caller invalidates related queries and shows feedback in `onSuccess`/`onError`
 * (see `docs/map/services.md`).
 */
export const useDeleteGroup = (tournamentId: string) => {
  return useMutation({
    mutationFn: (id: string) => deleteGroup(tournamentId, id),
  });
};
