import { useMutation, useQueryClient } from "@tanstack/react-query";
import { matchEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { MatchListItem } from "@/types/matches";

async function startMatch(tournamentId: string, id: string): Promise<MatchListItem> {
  const response = await fetch(matchEndpoints.start(tournamentId, id), {
    method: "POST",
    headers: getAuthHeaders(),
  });

  return handleResponse<MatchListItem>(response);
}

export const useStartMatch = (tournamentId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => startMatch(tournamentId, id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.getMatches(tournamentId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.getMatch(tournamentId, id) });
    },
  });
};
