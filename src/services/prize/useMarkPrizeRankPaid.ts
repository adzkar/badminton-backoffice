import { useMutation } from "@tanstack/react-query";
import { prizeRankEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { MarkPrizeRankPaidRequest, PrizeRank } from "@/types/prize";
import type { DetailResponse } from "@/types/common";

async function markPrizeRankPaid(
  tournamentId: string,
  id: string,
  data: MarkPrizeRankPaidRequest,
): Promise<DetailResponse<PrizeRank>> {
  const response = await fetch(prizeRankEndpoints.markPaid(tournamentId, id), {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  return handleResponse<DetailResponse<PrizeRank>>(response);
}

/**
 * Mark a prize rank as paid.
 *
 * `POST /tournaments/{tournamentId}/prize-ranks/{id}/mark-paid` (`prizeRankEndpoints.markPaid`).
 * Freezes the amounts and writes the payout ledger rows; `409` when already paid.
 * Mutation hook: the caller invalidates related queries and shows feedback in `onSuccess`
 * (see `docs/map/services.md`).
 */
export const useMarkPrizeRankPaid = (tournamentId: string) => {
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: MarkPrizeRankPaidRequest }) =>
      markPrizeRankPaid(tournamentId, id, data),
  });
};
