import { useMutation } from "@tanstack/react-query";
import { matchEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { GeneratedBracket, GenerateBracketRequest } from "@/types/matches";
import type { DetailResponse } from "@/types/common";

async function generateBracket(
  tournamentId: string,
  data: GenerateBracketRequest,
): Promise<DetailResponse<GeneratedBracket>> {
  const response = await fetch(matchEndpoints.generateBracket(tournamentId), {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  return handleResponse<DetailResponse<GeneratedBracket>>(response);
}

/**
 * Generate bracket.
 *
 * `POST /tournaments/{tournamentId}/brackets/generate` (`matchEndpoints.generateBracket`).
 * Mutation hook: the caller invalidates related queries and shows feedback in `onSuccess`/`onError`
 * (see `docs/map/services.md`).
 */
export const useGenerateBracket = (tournamentId: string) => {
  return useMutation({
    mutationFn: (data: GenerateBracketRequest) => generateBracket(tournamentId, data),
  });
};
