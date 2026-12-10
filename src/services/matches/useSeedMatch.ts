import { useMutation } from "@tanstack/react-query";
import { matchEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { MatchListItem, SeedMatchRequest } from "@/types/matches";
import type { DetailResponse } from "@/types/common";

async function seedMatch(
  tournamentId: string,
  id: string,
  data: SeedMatchRequest,
): Promise<DetailResponse<MatchListItem>> {
  const response = await fetch(matchEndpoints.seed(tournamentId, id), {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  return handleResponse<DetailResponse<MatchListItem>>(response);
}

/**
 * Seed match.
 *
 * `POST /tournaments/{tournamentId}/matches/{id}/seed` (`matchEndpoints.seed`).
 * Mutation hook: the caller invalidates related queries and shows feedback in `onSuccess`/`onError`
 * (see `docs/map/services.md`).
 */
export const useSeedMatch = (tournamentId: string) => {
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: SeedMatchRequest }) =>
      seedMatch(tournamentId, id, data),
  });
};
