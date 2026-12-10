import { useMutation } from "@tanstack/react-query";
import { matchEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { MatchListItem, WalkoverMatchRequest } from "@/types/matches";
import type { DetailResponse } from "@/types/common";

async function walkoverMatch(
  tournamentId: string,
  id: string,
  data: WalkoverMatchRequest,
): Promise<DetailResponse<MatchListItem>> {
  const response = await fetch(matchEndpoints.walkover(tournamentId, id), {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  return handleResponse<DetailResponse<MatchListItem>>(response);
}

/**
 * Walkover match.
 *
 * `POST /tournaments/{tournamentId}/matches/{id}/walkover` (`matchEndpoints.walkover`).
 * Mutation hook: the caller invalidates related queries and shows feedback in `onSuccess`/`onError`
 * (see `docs/map/services.md`).
 */
export const useWalkoverMatch = (tournamentId: string) => {
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: WalkoverMatchRequest }) =>
      walkoverMatch(tournamentId, id, data),
  });
};
