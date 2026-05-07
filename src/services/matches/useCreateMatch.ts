import { useMutation, useQueryClient } from "@tanstack/react-query";
import { matchEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { MatchListItem, CreateMatchRequest } from "@/types/matches";

async function createMatch(tournamentId: string, data: CreateMatchRequest): Promise<MatchListItem> {
  const response = await fetch(matchEndpoints.create(tournamentId), {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  return handleResponse<MatchListItem>(response);
}

export const useCreateMatch = (tournamentId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateMatchRequest) => createMatch(tournamentId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.getMatches(tournamentId) });
    },
  });
};
