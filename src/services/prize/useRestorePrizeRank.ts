import { useMutation } from "@tanstack/react-query";
import { prizeRankEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { PrizeRank } from "@/types/prize";
import type { DetailResponse } from "@/types/common";

async function restorePrizeRank(
  tournamentId: string,
  id: string,
): Promise<DetailResponse<PrizeRank>> {
  const response = await fetch(prizeRankEndpoints.restore(tournamentId, id), {
    method: "POST",
    headers: getAuthHeaders(),
  });

  return handleResponse<DetailResponse<PrizeRank>>(response);
}

/**
 * Restore prize rank.
 *
 * `POST /tournaments/{tournamentId}/prize-ranks/{id}/restore` (`prizeRankEndpoints.restore`).
 * Amounts are refreshed; `400` for an unconfigured rank, `409` for a full rank or paid row.
 * Mutation hook: the caller invalidates related queries and shows feedback in `onSuccess`
 * (see `docs/map/services.md`).
 */
export const useRestorePrizeRank = (tournamentId: string) => {
  return useMutation({
    mutationFn: (id: string) => restorePrizeRank(tournamentId, id),
  });
};
