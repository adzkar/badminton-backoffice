import { useMutation, useQueryClient } from "@tanstack/react-query";
import { matchEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { GeneratedBracket, GenerateBracketRequest } from "@/types/matches";

async function generateBracket(
  tournamentId: string,
  data: GenerateBracketRequest,
): Promise<GeneratedBracket> {
  const response = await fetch(matchEndpoints.generateBracket(tournamentId), {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  return handleResponse<GeneratedBracket>(response);
}

export const useGenerateBracket = (tournamentId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: GenerateBracketRequest) => generateBracket(tournamentId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.getMatches(tournamentId) });
    },
  });
};
