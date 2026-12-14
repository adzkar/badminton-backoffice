import { useMutation } from "@tanstack/react-query";
import { matchEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { MatchRecord } from "@/types/matches";
import type { DetailResponse } from "@/types/common";
import { queryKeys } from "./queryKeys";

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
 * (see `docs/map/services.md`). The mutation variable is the match id, keyed by
 * `queryKeys.startingMatches` so `MatchActions` can show it as pending. Return the refetch
 * promise from `onSettled` to stay pending until the lists are up to date.
 */
export const useStartMatch = (tournamentId: string, options?: { onSettled?: () => unknown }) => {
  return useMutation({
    mutationKey: queryKeys.startingMatches,
    mutationFn: (id: string) => startMatch(tournamentId, id),
    onSettled: options?.onSettled,
  });
};
