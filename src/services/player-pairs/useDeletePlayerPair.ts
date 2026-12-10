import { useMutation } from "@tanstack/react-query";
import { playerPairEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";

async function deletePlayerPair(tournamentId: string, id: string): Promise<void> {
  const response = await fetch(playerPairEndpoints.delete(tournamentId, id), {
    method: "DELETE",
    headers: getAuthHeaders(),
  });

  return handleResponse<void>(response);
}

/**
 * Delete player pair.
 *
 * `DELETE /tournaments/{tournamentId}/player-pairs/{id}` (`playerPairEndpoints.delete`).
 * Mutation hook: the caller invalidates related queries and shows feedback in `onSuccess`/`onError`
 * (see `docs/map/services.md`).
 */
export const useDeletePlayerPair = (tournamentId: string) => {
  return useMutation({
    mutationFn: (id: string) => deletePlayerPair(tournamentId, id),
  });
};
