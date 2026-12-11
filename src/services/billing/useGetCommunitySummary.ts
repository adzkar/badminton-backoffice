import { useQuery } from "@tanstack/react-query";
import { billingEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { BillingResponse, CommunityBillingSummary } from "@/types/billing";

async function getCommunitySummary(
  tournamentId: string,
  communityId: string,
): Promise<BillingResponse<CommunityBillingSummary>> {
  const response = await fetch(billingEndpoints.communitySummary(tournamentId, communityId), {
    headers: getAuthHeaders(),
  });

  return handleResponse<BillingResponse<CommunityBillingSummary>>(response);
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
