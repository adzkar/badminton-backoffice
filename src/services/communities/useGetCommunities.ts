import { useQuery } from "@tanstack/react-query";
import { communityEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { Community, ListCommunitiesQuery } from "@/types/communities";
import type { ListResponse } from "@/types/common";

async function getCommunities(
  tournamentId: string,
  query?: ListCommunitiesQuery,
): Promise<ListResponse<Community>> {
  const params = new URLSearchParams();
  if (query?.page) params.set("page", String(query.page));
  if (query?.page_size) params.set("page_size", String(query.page_size));
  if (query?.search) params.set("search", query.search);
  if (query?.include_deleted) params.set("include_deleted", String(query.include_deleted));

  const url = `${communityEndpoints.list(tournamentId)}?${params.toString()}`;

  const response = await fetch(url, {
    headers: getAuthHeaders(),
  });

  return handleResponse<ListResponse<Community>>(response);
}

/**
 * Get communities.
 *
 * `GET /tournaments/{tournamentId}/communities` (`communityEndpoints.list`).
 * Query hook; it stays disabled until its id arguments are set.
 */
export const useGetCommunities = (tournamentId: string, query?: ListCommunitiesQuery) => {
  return useQuery({
    queryKey: queryKeys.getCommunities(tournamentId, query),
    queryFn: () => getCommunities(tournamentId, query),
    enabled: !!tournamentId,
  });
};
