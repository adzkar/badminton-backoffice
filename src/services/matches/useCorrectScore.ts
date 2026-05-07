import { useMutation, useQueryClient } from "@tanstack/react-query";
import { matchEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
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
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: CorrectScoreRequest }) =>
      correctScore(tournamentId, id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.getMatches(tournamentId) });
      queryClient.invalidateQueries({
        queryKey: queryKeys.getMatch(tournamentId, variables.id),
      });
    },
  });
};
