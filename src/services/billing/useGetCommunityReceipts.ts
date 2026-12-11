import { useQuery } from "@tanstack/react-query";
import { billingEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { BillingResponse, CommunityBillingQuery, CommunityReceipts } from "@/types/billing";

async function getCommunityReceipts(
  tournamentId: string,
  communityId: string,
  query?: CommunityBillingQuery,
): Promise<BillingResponse<CommunityReceipts>> {
  const params = new URLSearchParams();
  if (query?.page) params.set("page", String(query.page));
  if (query?.page_size) params.set("page_size", String(query.page_size));

  const url = `${billingEndpoints.communityReceipts(tournamentId, communityId)}?${params.toString()}`;

  const response = await fetch(url, {
    headers: getAuthHeaders(),
  });

  return handleResponse<BillingResponse<CommunityReceipts>>(response);
}

/**
 * Get community receipts.
 *
 * `GET /tournaments/{tournamentId}/billing/communities/{communityId}/receipts` (`billingEndpoints.communityReceipts`).
 * Query hook; it stays disabled until its id arguments are set.
 * Only `players` is paged (API default `page_size` 20, max 100); `summary` covers
 * every player in the community, so read totals from it, never sum `players`.
 * Page changes keep the previous page as placeholder data for the same community
 * so the controls and totals do not flicker while the next page loads.
 */
export const useGetCommunityReceipts = (
  tournamentId: string,
  communityId: string,
  query?: CommunityBillingQuery,
) => {
  return useQuery({
    queryKey: queryKeys.getCommunityReceipts(tournamentId, communityId, query),
    queryFn: () => getCommunityReceipts(tournamentId, communityId, query),
    placeholderData: (previousData) =>
      previousData?.data.community_id === communityId ? previousData : undefined,
    enabled: !!tournamentId && !!communityId,
  });
};
