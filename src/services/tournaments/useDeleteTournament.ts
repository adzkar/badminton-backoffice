import { useMutation } from "@tanstack/react-query";
import { tournamentEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";

async function deleteTournament(id: string): Promise<void> {
  const response = await fetch(tournamentEndpoints.delete(id), {
    method: "DELETE",
    headers: getAuthHeaders(),
  });

  return handleResponse<void>(response);
}

/**
 * Delete tournament.
 *
 * `DELETE /tournaments/{id}` (`tournamentEndpoints.delete`).
 * Mutation hook: the caller invalidates related queries and shows feedback in `onSuccess`/`onError`
 * (see `docs/map/services.md`).
 */
export const useDeleteTournament = () => {
  return useMutation({
    mutationFn: deleteTournament,
  });
};
