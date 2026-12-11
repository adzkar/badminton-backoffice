import { useMutation } from "@tanstack/react-query";
import { prizeRankEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { CreatePrizeRankRequest, PrizeRank } from "@/types/prize";
import type { DetailResponse } from "@/types/common";

async function createPrizeRank(
  tournamentId: string,
  data: CreatePrizeRankRequest,
): Promise<DetailResponse<PrizeRank>> {
  const response = await fetch(prizeRankEndpoints.create(tournamentId), {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  return handleResponse<DetailResponse<PrizeRank>>(response);
}

/**
 * Create prize rank (placement only).
 *
 * `POST /tournaments/{tournamentId}/prize-ranks` (`prizeRankEndpoints.create`).
 * Send only `rank` and `pair_id`; money is calculated by the API.
 * Mutation hook: the caller invalidates related queries and shows feedback in `onSuccess`
 * (see `docs/map/services.md`).
 */
export const useCreatePrizeRank = (tournamentId: string) => {
  return useMutation({
    mutationFn: (data: CreatePrizeRankRequest) => createPrizeRank(tournamentId, data),
  });
};
