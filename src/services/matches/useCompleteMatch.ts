import { useMutation } from "@tanstack/react-query";
import { matchEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { MatchListItem, CompleteMatchRequest } from "@/types/matches";
import type { DetailResponse } from "@/types/common";

async function completeMatch(
  tournamentId: string,
  id: string,
  data: CompleteMatchRequest,
): Promise<DetailResponse<MatchListItem>> {
  const response = await fetch(matchEndpoints.complete(tournamentId, id), {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  return handleResponse<DetailResponse<MatchListItem>>(response);
}

/**
 * Complete match.
 *
 * `POST /tournaments/{tournamentId}/matches/{id}/complete` (`matchEndpoints.complete`).
 * Mutation hook: the caller invalidates related queries and shows feedback in `onSuccess`/`onError`
 * (see `docs/map/services.md`).
 */
export const useCompleteMatch = (tournamentId: string) => {
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: CompleteMatchRequest }) =>
      completeMatch(tournamentId, id, data),
  });
};
