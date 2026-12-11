import { useMutation } from "@tanstack/react-query";
import { matchEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { MatchRecord } from "@/types/matches";
import type { DetailResponse } from "@/types/common";

async function unseedMatchA(
  tournamentId: string,
  id: string,
): Promise<DetailResponse<MatchRecord>> {
  const response = await fetch(matchEndpoints.unseedA(tournamentId, id), {
    method: "DELETE",
    headers: getAuthHeaders(),
  });

  return handleResponse<DetailResponse<MatchRecord>>(response);
}

/**
 * Unseed match a.
 *
 * `DELETE /tournaments/{tournamentId}/matches/{id}/seed/a` (`matchEndpoints.unseedA`).
 * Mutation hook: the caller invalidates related queries and shows feedback in `onSuccess`/`onError`
 * (see `docs/map/services.md`).
 */
export const useUnseedMatchA = (tournamentId: string) => {
  return useMutation({
    mutationFn: (id: string) => unseedMatchA(tournamentId, id),
  });
};
