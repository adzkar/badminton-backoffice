import { useMutation } from "@tanstack/react-query";
import { prizeConfigEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { PrizeConfig } from "@/types/prize";
import type { DetailResponse } from "@/types/common";

async function restorePrizeConfig(
  tournamentId: string,
  id: string,
): Promise<DetailResponse<PrizeConfig>> {
  const response = await fetch(prizeConfigEndpoints.restore(tournamentId, id), {
    method: "POST",
    headers: getAuthHeaders(),
  });

  return handleResponse<DetailResponse<PrizeConfig>>(response);
}

/**
 * Restore prize configuration.
 *
 * `POST /tournaments/{tournamentId}/prize-configs/{id}/restore` (`prizeConfigEndpoints.restore`).
 * Mutation hook: the caller invalidates related queries and shows feedback in `onSuccess`
 * (see `docs/map/services.md`).
 */
export const useRestorePrizeConfig = (tournamentId: string) => {
  return useMutation({
    mutationFn: (id: string) => restorePrizeConfig(tournamentId, id),
  });
};
