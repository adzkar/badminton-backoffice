import { useMutation } from "@tanstack/react-query";
import { prizeRankEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";

async function deletePrizeRank(tournamentId: string, id: string): Promise<void> {
  const response = await fetch(prizeRankEndpoints.delete(tournamentId, id), {
    method: "DELETE",
    headers: getAuthHeaders(),
  });

  return handleResponse<void>(response);
}

/**
 * Delete prize rank.
 *
 * `DELETE /tournaments/{tournamentId}/prize-ranks/{id}` (`prizeRankEndpoints.delete`).
 * A paid row returns `409` until its payout is voided.
 * Mutation hook: the caller invalidates related queries and shows feedback in `onSuccess`
 * (see `docs/map/services.md`).
 */
export const useDeletePrizeRank = (tournamentId: string) => {
  return useMutation({
    mutationFn: (id: string) => deletePrizeRank(tournamentId, id),
  });
};
