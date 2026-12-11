import { useMutation } from "@tanstack/react-query";
import { prizeRankEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { UpdatePrizeRankRequest, PrizeRank } from "@/types/prize";
import type { DetailResponse } from "@/types/common";

async function updatePrizeRank(
  tournamentId: string,
  id: string,
  data: UpdatePrizeRankRequest,
): Promise<DetailResponse<PrizeRank>> {
  const response = await fetch(prizeRankEndpoints.update(tournamentId, id), {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  return handleResponse<DetailResponse<PrizeRank>>(response);
}

/**
 * Update prize rank placement.
 *
 * `PUT /tournaments/{tournamentId}/prize-ranks/{id}` (`prizeRankEndpoints.update`).
 * A paid row returns `409` until its payout is voided.
 * Mutation hook: the caller invalidates related queries and shows feedback in `onSuccess`
 * (see `docs/map/services.md`).
 */
export const useUpdatePrizeRank = (tournamentId: string) => {
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdatePrizeRankRequest }) =>
      updatePrizeRank(tournamentId, id, data),
  });
};
