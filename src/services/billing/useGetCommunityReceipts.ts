import { useQuery } from "@tanstack/react-query";
import { billingEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { CommunityReceipts } from "@/types/billing";
import { DetailResponse } from "@/types/common";

async function getCommunityReceipts(
  tournamentId: string,
  communityId: string,
): Promise<DetailResponse<CommunityReceipts>> {
  const response = await fetch(billingEndpoints.communityReceipts(tournamentId, communityId), {
    headers: getAuthHeaders(),
  });

  return handleResponse<DetailResponse<CommunityReceipts>>(response);
}

/**
 * Get community receipts.
 *
 * `GET /tournaments/{tournamentId}/billing/communities/{communityId}/receipts` (`billingEndpoints.communityReceipts`).
 * Query hook; it stays disabled until its id arguments are set.
 */
export const useGetCommunityReceipts = (tournamentId: string, communityId: string) => {
  return useQuery({
    queryKey: queryKeys.getCommunityReceipts(tournamentId, communityId),
    queryFn: () => getCommunityReceipts(tournamentId, communityId),
    enabled: !!tournamentId && !!communityId,
  });
};
