import { useMutation } from "@tanstack/react-query";
import { tournamentEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { Tournament } from "@/types/tournaments";
import type { DetailResponse } from "@/types/common";

async function restoreTournament(id: string): Promise<DetailResponse<Tournament>> {
  const response = await fetch(tournamentEndpoints.restore(id), {
    method: "POST",
    headers: getAuthHeaders(),
  });

  return handleResponse<DetailResponse<Tournament>>(response);
}

/**
 * Restore tournament.
 *
 * `POST /tournaments/{id}/restore` (`tournamentEndpoints.restore`).
 * Mutation hook: the caller invalidates related queries and shows feedback in `onSuccess`/`onError`
 * (see `docs/map/services.md`).
 */
export const useRestoreTournament = () => {
  return useMutation({
    mutationFn: restoreTournament,
  });
};
