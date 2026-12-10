import { useMutation } from "@tanstack/react-query";
import { matchEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { MatchListItem } from "@/types/matches";
import type { DetailResponse } from "@/types/common";

async function resetMatch(
  tournamentId: string,
  id: string,
): Promise<DetailResponse<MatchListItem>> {
  const response = await fetch(matchEndpoints.reset(tournamentId, id), {
    method: "POST",
    headers: getAuthHeaders(),
  });

  return handleResponse<DetailResponse<MatchListItem>>(response);
}

/**
 * Reset match.
 *
 * `POST /tournaments/{tournamentId}/matches/{id}/reset` (`matchEndpoints.reset`).
 * Mutation hook: the caller invalidates related queries and shows feedback in `onSuccess`/`onError`
 * (see `docs/map/services.md`).
 */
export const useResetMatch = (tournamentId: string) => {
  return useMutation({
    mutationFn: (id: string) => resetMatch(tournamentId, id),
  });
};
