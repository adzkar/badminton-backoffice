import { useMutation } from "@tanstack/react-query";
import { matchEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { MatchListItem } from "@/types/matches";

async function startMatch(tournamentId: string, id: string): Promise<MatchListItem> {
  const response = await fetch(matchEndpoints.start(tournamentId, id), {
    method: "POST",
    headers: getAuthHeaders(),
  });

  return handleResponse<MatchListItem>(response);
}

export const useStartMatch = (tournamentId: string) => {
  return useMutation({
    mutationFn: (id: string) => startMatch(tournamentId, id),
  });
};
