import { useQuery } from "@tanstack/react-query";
import { billingEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { CommunityBillingSummary } from "@/types/billing";
import { DetailResponse } from "@/types/common";

async function getCommunitySummary(
  tournamentId: string,
  communityId: string,
): Promise<DetailResponse<CommunityBillingSummary>> {
  const response = await fetch(billingEndpoints.communitySummary(tournamentId, communityId), {
    headers: getAuthHeaders(),
  });

  return handleResponse<DetailResponse<CommunityBillingSummary>>(response);
}

/**
 * Get community summary.
 *
 * `GET /tournaments/{tournamentId}/billing/communities/{communityId}/summary` (`billingEndpoints.communitySummary`).
 * Query hook; it stays disabled until its id arguments are set.
 */
export const useGetCommunitySummary = (tournamentId: string, communityId: string) => {
  return useQuery({
    queryKey: queryKeys.getCommunitySummary(tournamentId, communityId),
    queryFn: () => getCommunitySummary(tournamentId, communityId),
    enabled: !!tournamentId && !!communityId,
  });
};
