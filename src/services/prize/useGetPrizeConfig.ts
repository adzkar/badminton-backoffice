import { useQuery } from "@tanstack/react-query";
import { prizeConfigEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { PrizeConfig } from "@/types/prize";
import type { DetailResponse } from "@/types/common";

async function getPrizeConfig(
  tournamentId: string,
  id: string,
): Promise<DetailResponse<PrizeConfig>> {
  const response = await fetch(prizeConfigEndpoints.getById(tournamentId, id), {
    headers: getAuthHeaders(),
  });

  return handleResponse<DetailResponse<PrizeConfig>>(response);
}

/**
 * Get one prize configuration.
 *
 * `GET /tournaments/{tournamentId}/prize-configs/{id}` (`prizeConfigEndpoints.getById`).
 * Query hook; it stays disabled until its id arguments are set.
 */
export const useGetPrizeConfig = (tournamentId: string, id: string) => {
  return useQuery({
    queryKey: queryKeys.getPrizeConfig(tournamentId, id),
    queryFn: () => getPrizeConfig(tournamentId, id),
    enabled: !!tournamentId && !!id,
  });
};
