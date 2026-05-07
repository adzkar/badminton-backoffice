import { useMutation } from "@tanstack/react-query";
import { matchEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { MatchListItem, CorrectScoreRequest } from "@/types/matches";

async function correctScore(
  tournamentId: string,
  id: string,
  data: CorrectScoreRequest,
): Promise<MatchListItem> {
  const response = await fetch(matchEndpoints.correctScore(tournamentId, id), {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  return handleResponse<MatchListItem>(response);
}

export const useCorrectScore = (tournamentId: string) => {
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: CorrectScoreRequest }) =>
      correctScore(tournamentId, id, data),
  });
};
