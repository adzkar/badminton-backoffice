import { useMutation } from "@tanstack/react-query";
import { prizeRankEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { PrizeRank } from "@/types/prize";
import type { DetailResponse } from "@/types/common";

async function voidPrizeRankPayout(
  tournamentId: string,
  id: string,
): Promise<DetailResponse<PrizeRank>> {
  const response = await fetch(prizeRankEndpoints.voidPayout(tournamentId, id), {
    method: "POST",
    headers: getAuthHeaders(),
  });

  return handleResponse<DetailResponse<PrizeRank>>(response);
}

/**
 * Void a prize payout.
 *
 * `POST /tournaments/{tournamentId}/prize-ranks/{id}/void-payout` (`prizeRankEndpoints.voidPayout`).
 * No body. `409` when the row is not paid.
 * Mutation hook: the caller invalidates related queries and shows feedback in `onSuccess`
 * (see `docs/map/services.md`).
 */
export const useVoidPrizeRankPayout = (tournamentId: string) => {
  return useMutation({
    mutationFn: (id: string) => voidPrizeRankPayout(tournamentId, id),
  });
};
