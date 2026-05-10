import { useQuery } from "@tanstack/react-query";
import { billingEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { CommunityReceipts } from "@/types/billing";

// TODO: verify response format — may need DetailResponse<CommunityReceipts> wrapper
async function getCommunityReceipts(
  tournamentId: string,
  communityId: string,
): Promise<CommunityReceipts> {
  const response = await fetch(billingEndpoints.communityReceipts(tournamentId, communityId), {
    headers: getAuthHeaders(),
  });

  return handleResponse<CommunityReceipts>(response);
}

export const useGetCommunityReceipts = (tournamentId: string, communityId: string) => {
  return useQuery({
    queryKey: queryKeys.getCommunityReceipts(tournamentId, communityId),
    queryFn: () => getCommunityReceipts(tournamentId, communityId),
    enabled: !!tournamentId && !!communityId,
  });
};
