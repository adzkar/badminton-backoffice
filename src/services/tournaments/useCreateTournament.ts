import { useMutation } from "@tanstack/react-query";
import { tournamentEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { Tournament, TournamentRequest } from "@/types/tournaments";
import type { DetailResponse } from "@/types/common";

async function createTournament(data: TournamentRequest): Promise<DetailResponse<Tournament>> {
  const response = await fetch(tournamentEndpoints.create(), {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  return handleResponse<DetailResponse<Tournament>>(response);
}

/**
 * Create tournament.
 *
 * `POST /tournaments` (`tournamentEndpoints.create`).
 * Mutation hook: the caller invalidates related queries and shows feedback in `onSuccess`/`onError`
 * (see `docs/map/services.md`).
 */
export const useCreateTournament = () => {
  return useMutation({
    mutationFn: createTournament,
  });
};
