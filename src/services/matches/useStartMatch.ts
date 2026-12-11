import { useMutation } from "@tanstack/react-query";
import { matchEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { MatchRecord } from "@/types/matches";
import type { DetailResponse } from "@/types/common";

async function startMatch(tournamentId: string, id: string): Promise<DetailResponse<MatchRecord>> {
  const response = await fetch(matchEndpoints.start(tournamentId, id), {
    method: "POST",
    headers: getAuthHeaders(),
  });

  return handleResponse<DetailResponse<MatchRecord>>(response);
}

/**
 * Start match.
 *
 * `POST /tournaments/{tournamentId}/matches/{id}/start` (`matchEndpoints.start`).
 * Mutation hook: the caller invalidates related queries and shows feedback in `onSuccess`/`onError`
 * (see `docs/map/services.md`).
 */
export const useStartMatch = (tournamentId: string) => {
  return useMutation({
    mutationFn: (id: string) => startMatch(tournamentId, id),
  });
};
