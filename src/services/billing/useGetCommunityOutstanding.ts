import { useQuery } from "@tanstack/react-query";
import { billingEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { CommunityOutstanding } from "@/types/billing";

// TODO: verify response format — may need DetailResponse<CommunityOutstanding> wrapper
async function getCommunityOutstanding(
  tournamentId: string,
  communityId: string,
): Promise<CommunityOutstanding> {
  const response = await fetch(billingEndpoints.communityOutstanding(tournamentId, communityId), {
    headers: getAuthHeaders(),
  });

  return handleResponse<CommunityOutstanding>(response);
}

export const useGetCommunityOutstanding = (tournamentId: string, communityId: string) => {
  return useQuery({
    queryKey: queryKeys.getCommunityOutstanding(tournamentId, communityId),
    queryFn: () => getCommunityOutstanding(tournamentId, communityId),
    enabled: !!tournamentId && !!communityId,
  });
};
