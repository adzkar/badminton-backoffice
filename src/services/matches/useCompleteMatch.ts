import { useMutation, useQueryClient } from "@tanstack/react-query";
import { matchEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { MatchListItem, CompleteMatchRequest } from "@/types/matches";

async function completeMatch(
  tournamentId: string,
  id: string,
  data: CompleteMatchRequest,
): Promise<MatchListItem> {
  const response = await fetch(matchEndpoints.complete(tournamentId, id), {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  return handleResponse<MatchListItem>(response);
}

export const useCompleteMatch = (tournamentId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: CompleteMatchRequest }) =>
      completeMatch(tournamentId, id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.getMatches(tournamentId) });
      queryClient.invalidateQueries({
        queryKey: queryKeys.getMatch(tournamentId, variables.id),
      });
    },
  });
};
