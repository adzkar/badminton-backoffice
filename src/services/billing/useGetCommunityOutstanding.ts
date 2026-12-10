import { useQuery } from "@tanstack/react-query";
import { billingEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { CommunityOutstanding } from "@/types/billing";
import { DetailResponse } from "@/types/common";

async function getCommunityOutstanding(
  tournamentId: string,
  communityId: string,
): Promise<DetailResponse<CommunityOutstanding>> {
  const response = await fetch(billingEndpoints.communityOutstanding(tournamentId, communityId), {
    headers: getAuthHeaders(),
  });

  return handleResponse<DetailResponse<CommunityOutstanding>>(response);
}

/**
 * Get community outstanding.
 *
 * `GET /tournaments/{tournamentId}/billing/communities/{communityId}/outstanding` (`billingEndpoints.communityOutstanding`).
 * Query hook; it stays disabled until its id arguments are set.
 */
export const useGetCommunityOutstanding = (tournamentId: string, communityId: string) => {
  return useQuery({
    queryKey: queryKeys.getCommunityOutstanding(tournamentId, communityId),
    queryFn: () => getCommunityOutstanding(tournamentId, communityId),
    enabled: !!tournamentId && !!communityId,
  });
};
