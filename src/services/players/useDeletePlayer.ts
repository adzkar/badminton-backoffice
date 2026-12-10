import { useMutation } from "@tanstack/react-query";
import { playerEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";

async function deletePlayer(tournamentId: string, id: string): Promise<void> {
  const response = await fetch(playerEndpoints.delete(tournamentId, id), {
    method: "DELETE",
    headers: getAuthHeaders(),
  });

  return handleResponse<void>(response);
}

/**
 * Delete player.
 *
 * `DELETE /tournaments/{tournamentId}/players/{id}` (`playerEndpoints.delete`).
 * Mutation hook: the caller invalidates related queries and shows feedback in `onSuccess`/`onError`
 * (see `docs/map/services.md`).
 */
export const useDeletePlayer = (tournamentId: string) => {
  return useMutation({
    mutationFn: (id: string) => deletePlayer(tournamentId, id),
  });
};
