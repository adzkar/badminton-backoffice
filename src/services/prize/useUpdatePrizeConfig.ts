import { useMutation } from "@tanstack/react-query";
import { prizeConfigEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { UpdatePrizeConfigRequest, PrizeConfig } from "@/types/prize";
import type { DetailResponse } from "@/types/common";

async function updatePrizeConfig(
  tournamentId: string,
  id: string,
  data: UpdatePrizeConfigRequest,
): Promise<DetailResponse<PrizeConfig>> {
  const response = await fetch(prizeConfigEndpoints.update(tournamentId, id), {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  return handleResponse<DetailResponse<PrizeConfig>>(response);
}

/**
 * Update prize configuration.
 *
 * `PUT /tournaments/{tournamentId}/prize-configs/{id}` (`prizeConfigEndpoints.update`).
 * `rank` is not updatable (`400`).
 * Mutation hook: the caller invalidates related queries and shows feedback in `onSuccess`
 * (see `docs/map/services.md`).
 */
export const useUpdatePrizeConfig = (tournamentId: string) => {
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdatePrizeConfigRequest }) =>
      updatePrizeConfig(tournamentId, id, data),
  });
};
