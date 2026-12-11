import { useMutation } from "@tanstack/react-query";
import { prizeConfigEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { CreatePrizeConfigRequest, PrizeConfig } from "@/types/prize";
import type { DetailResponse } from "@/types/common";

async function createPrizeConfig(
  tournamentId: string,
  data: CreatePrizeConfigRequest,
): Promise<DetailResponse<PrizeConfig>> {
  const response = await fetch(prizeConfigEndpoints.create(tournamentId), {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  return handleResponse<DetailResponse<PrizeConfig>>(response);
}

/**
 * Create prize configuration.
 *
 * `POST /tournaments/{tournamentId}/prize-configs` (`prizeConfigEndpoints.create`).
 * A second live config for the same rank returns `409`.
 * Mutation hook: the caller invalidates related queries and shows feedback in `onSuccess`
 * (see `docs/map/services.md`).
 */
export const useCreatePrizeConfig = (tournamentId: string) => {
  return useMutation({
    mutationFn: (data: CreatePrizeConfigRequest) => createPrizeConfig(tournamentId, data),
  });
};
