import { useQuery } from "@tanstack/react-query";
import { communityEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { Community } from "@/types/communities";
import type { DetailResponse } from "@/types/common";

async function getCommunity(tournamentId: string, id: string): Promise<DetailResponse<Community>> {
  const response = await fetch(communityEndpoints.getById(tournamentId, id), {
    headers: getAuthHeaders(),
  });

  return handleResponse<DetailResponse<Community>>(response);
}

/**
 * Get community.
 *
 * `GET /tournaments/{tournamentId}/communities/{id}` (`communityEndpoints.getById`).
 * Query hook; it stays disabled until its id arguments are set.
 */
export const useGetCommunity = (tournamentId: string, id: string) => {
  return useQuery({
    queryKey: queryKeys.getCommunity(tournamentId, id),
    queryFn: () => getCommunity(tournamentId, id),
    enabled: !!tournamentId && !!id,
  });
};
