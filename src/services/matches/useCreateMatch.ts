import { useMutation } from "@tanstack/react-query";
import { matchEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { MatchListItem, CreateMatchRequest } from "@/types/matches";
import type { DetailResponse } from "@/types/common";

async function createMatch(
  tournamentId: string,
  data: CreateMatchRequest,
): Promise<DetailResponse<MatchListItem>> {
  const response = await fetch(matchEndpoints.create(tournamentId), {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  return handleResponse<DetailResponse<MatchListItem>>(response);
}

/**
 * Create match.
 *
 * `POST /tournaments/{tournamentId}/matches` (`matchEndpoints.create`).
 * Mutation hook: the caller invalidates related queries and shows feedback in `onSuccess`/`onError`
 * (see `docs/map/services.md`).
 */
export const useCreateMatch = (tournamentId: string) => {
  return useMutation({
    mutationFn: (data: CreateMatchRequest) => createMatch(tournamentId, data),
  });
};
