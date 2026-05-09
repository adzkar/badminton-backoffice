import { useMutation } from "@tanstack/react-query";
import { matchEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { MatchListItem, CompleteMatchRequest } from "@/types/matches";
import type { DetailResponse } from "@/types/common";

async function completeMatch(
  tournamentId: string,
  id: string,
  data: CompleteMatchRequest,
): Promise<DetailResponse<MatchListItem>> {
  const response = await fetch(matchEndpoints.complete(tournamentId, id), {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  return handleResponse<DetailResponse<MatchListItem>>(response);
}

export const useCompleteMatch = (tournamentId: string) => {
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: CompleteMatchRequest }) =>
      completeMatch(tournamentId, id, data),
  });
};
