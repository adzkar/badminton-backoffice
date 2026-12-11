import { useMutation } from "@tanstack/react-query";
import { matchEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { CorrectedMatch, CorrectScoreRequest } from "@/types/matches";
import type { DetailResponse } from "@/types/common";

async function correctScore(
  tournamentId: string,
  id: string,
  data: CorrectScoreRequest,
): Promise<DetailResponse<CorrectedMatch>> {
  const response = await fetch(matchEndpoints.correctScore(tournamentId, id), {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  return handleResponse<DetailResponse<CorrectedMatch>>(response);
}

/**
 * Correct score.
 *
 * `POST /tournaments/{tournamentId}/matches/{id}/correct-score` (`matchEndpoints.correctScore`).
 * Mutation hook: the caller invalidates related queries and shows feedback in `onSuccess`/`onError`
 * (see `docs/map/services.md`).
 */
export const useCorrectScore = (tournamentId: string) => {
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: CorrectScoreRequest }) =>
      correctScore(tournamentId, id, data),
  });
};
