import { useMutation } from "@tanstack/react-query";
import { matchEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { MatchListItem } from "@/types/matches";
import type { DetailResponse } from "@/types/common";

async function unseedMatchB(
  tournamentId: string,
  id: string,
): Promise<DetailResponse<MatchListItem>> {
  const response = await fetch(matchEndpoints.unseedB(tournamentId, id), {
    method: "DELETE",
    headers: getAuthHeaders(),
  });

  return handleResponse<DetailResponse<MatchListItem>>(response);
}

/**
 * Unseed match b.
 *
 * `DELETE /tournaments/{tournamentId}/matches/{id}/seed/b` (`matchEndpoints.unseedB`).
 * Mutation hook: the caller invalidates related queries and shows feedback in `onSuccess`/`onError`
 * (see `docs/map/services.md`).
 */
export const useUnseedMatchB = (tournamentId: string) => {
  return useMutation({
    mutationFn: (id: string) => unseedMatchB(tournamentId, id),
  });
};
