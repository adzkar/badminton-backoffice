import { useMutation } from "@tanstack/react-query";
import { matchEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { MatchListItem } from "@/types/matches";
import type { DetailResponse } from "@/types/common";

async function clearScheduleMatch(
  tournamentId: string,
  id: string,
): Promise<DetailResponse<MatchListItem>> {
  const response = await fetch(matchEndpoints.clearSchedule(tournamentId, id), {
    method: "POST",
    headers: getAuthHeaders(),
  });

  return handleResponse<DetailResponse<MatchListItem>>(response);
}

/**
 * Clear schedule match.
 *
 * `POST /tournaments/{tournamentId}/matches/{id}/clear-schedule` (`matchEndpoints.clearSchedule`).
 * Mutation hook: the caller invalidates related queries and shows feedback in `onSuccess`/`onError`
 * (see `docs/map/services.md`).
 */
export const useClearScheduleMatch = (tournamentId: string) => {
  return useMutation({
    mutationFn: (id: string) => clearScheduleMatch(tournamentId, id),
  });
};
