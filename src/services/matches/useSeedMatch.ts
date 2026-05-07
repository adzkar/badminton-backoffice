import { useMutation } from "@tanstack/react-query";
import { matchEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { MatchListItem, SeedMatchRequest } from "@/types/matches";

async function seedMatch(
  tournamentId: string,
  id: string,
  data: SeedMatchRequest,
): Promise<MatchListItem> {
  const response = await fetch(matchEndpoints.seed(tournamentId, id), {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  return handleResponse<MatchListItem>(response);
}

export const useSeedMatch = (tournamentId: string) => {
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: SeedMatchRequest }) =>
      seedMatch(tournamentId, id, data),
  });
};
