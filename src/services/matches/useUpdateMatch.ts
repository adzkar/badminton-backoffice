import { useMutation } from "@tanstack/react-query";
import { matchEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { MatchListItem, UpdateMatchRequest } from "@/types/matches";
import type { DetailResponse } from "@/types/common";

async function updateMatch(
  tournamentId: string,
  id: string,
  data: UpdateMatchRequest,
): Promise<DetailResponse<MatchListItem>> {
  const response = await fetch(matchEndpoints.update(tournamentId, id), {
    method: "PATCH",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  return handleResponse<DetailResponse<MatchListItem>>(response);
}

/**
 * Update match.
 *
 * `PATCH /tournaments/{tournamentId}/matches/{id}` (`matchEndpoints.update`).
 * Mutation hook: the caller invalidates related queries and shows feedback in `onSuccess`/`onError`
 * (see `docs/map/services.md`).
 */
export const useUpdateMatch = (tournamentId: string) => {
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateMatchRequest }) =>
      updateMatch(tournamentId, id, data),
  });
};
