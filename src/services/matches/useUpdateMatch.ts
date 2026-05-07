import { useMutation, useQueryClient } from "@tanstack/react-query";
import { matchEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { MatchListItem, UpdateMatchRequest } from "@/types/matches";

async function updateMatch(
  tournamentId: string,
  id: string,
  data: UpdateMatchRequest,
): Promise<MatchListItem> {
  const response = await fetch(matchEndpoints.update(tournamentId, id), {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  return handleResponse<MatchListItem>(response);
}

export const useUpdateMatch = (tournamentId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateMatchRequest }) =>
      updateMatch(tournamentId, id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.getMatches(tournamentId) });
      queryClient.invalidateQueries({
        queryKey: queryKeys.getMatch(tournamentId, variables.id),
      });
    },
  });
};
