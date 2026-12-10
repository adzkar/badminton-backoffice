import { useMutation } from "@tanstack/react-query";
import { tournamentEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { Tournament, TournamentRequest } from "@/types/tournaments";
import type { DetailResponse } from "@/types/common";

async function updateTournament(
  id: string,
  data: TournamentRequest,
): Promise<DetailResponse<Tournament>> {
  const response = await fetch(tournamentEndpoints.update(id), {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  return handleResponse<DetailResponse<Tournament>>(response);
}

/**
 * Update tournament.
 *
 * `PUT /tournaments/{id}` (`tournamentEndpoints.update`).
 * Mutation hook: the caller invalidates related queries and shows feedback in `onSuccess`/`onError`
 * (see `docs/map/services.md`).
 */
export const useUpdateTournament = () => {
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: TournamentRequest }) =>
      updateTournament(id, data),
  });
};
