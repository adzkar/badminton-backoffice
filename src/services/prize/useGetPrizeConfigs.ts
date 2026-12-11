import { useQuery } from "@tanstack/react-query";
import { prizeConfigEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { ListPrizeConfigsQuery, ListPrizeConfigsResponse } from "@/types/prize";

async function getPrizeConfigs(
  tournamentId: string,
  query?: ListPrizeConfigsQuery,
): Promise<ListPrizeConfigsResponse> {
  const params = new URLSearchParams();
  if (query?.include_deleted) params.set("include_deleted", String(query.include_deleted));

  const response = await fetch(`${prizeConfigEndpoints.list(tournamentId)}?${params.toString()}`, {
    headers: getAuthHeaders(),
  });

  return handleResponse<ListPrizeConfigsResponse>(response);
}

/**
 * Get prize configuration (gross amount per rank).
 *
 * `GET /tournaments/{tournamentId}/prize-configs` (`prizeConfigEndpoints.list`).
 * Query hook; `data.data` is a plain array ordered by rank, not a paginated list.
 */
export const useGetPrizeConfigs = (tournamentId: string, query?: ListPrizeConfigsQuery) => {
  return useQuery({
    queryKey: queryKeys.getPrizeConfigs(tournamentId, query),
    queryFn: () => getPrizeConfigs(tournamentId, query),
    enabled: !!tournamentId,
  });
};
