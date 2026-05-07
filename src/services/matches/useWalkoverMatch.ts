import { useMutation, useQueryClient } from "@tanstack/react-query";
import { matchEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { MatchListItem, WalkoverMatchRequest } from "@/types/matches";

async function walkoverMatch(
  tournamentId: string,
  id: string,
  data: WalkoverMatchRequest,
): Promise<MatchListItem> {
  const response = await fetch(matchEndpoints.walkover(tournamentId, id), {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  return handleResponse<MatchListItem>(response);
}

export const useWalkoverMatch = (tournamentId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: WalkoverMatchRequest }) =>
      walkoverMatch(tournamentId, id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.getMatches(tournamentId) });
      queryClient.invalidateQueries({
        queryKey: queryKeys.getMatch(tournamentId, variables.id),
      });
    },
  });
};
