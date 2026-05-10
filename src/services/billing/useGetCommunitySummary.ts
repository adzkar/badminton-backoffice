import { useQuery } from "@tanstack/react-query";
import { billingEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { CommunityBillingSummary } from "@/types/billing";

// TODO: verify response format — may need DetailResponse<CommunityBillingSummary> wrapper
async function getCommunitySummary(
  tournamentId: string,
  communityId: string,
): Promise<CommunityBillingSummary> {
  const response = await fetch(billingEndpoints.communitySummary(tournamentId, communityId), {
    headers: getAuthHeaders(),
  });

  return handleResponse<CommunityBillingSummary>(response);
}

export const useGetCommunitySummary = (tournamentId: string, communityId: string) => {
  return useQuery({
    queryKey: queryKeys.getCommunitySummary(tournamentId, communityId),
    queryFn: () => getCommunitySummary(tournamentId, communityId),
    enabled: !!tournamentId && !!communityId,
  });
};
