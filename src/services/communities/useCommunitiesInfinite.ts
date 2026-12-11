import { communityEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { useInfiniteList } from "../useInfiniteList";
import { queryKeys } from "./queryKeys";
import type { Community, ListCommunitiesQuery } from "@/types/communities";
import type { ListResponse } from "@/types/common";

const DEFAULT_PAGE_SIZE = 20;

interface UseCommunitiesInfiniteOptions {
  tournamentId: string;
  search?: string;
  includeDeleted?: boolean;
  limit?: number;
}

interface CommunitiesInfiniteResult {
  communities: Community[];
  isLoading: boolean;
  isLoadingMore: boolean;
  hasMore: boolean;
  loadMore: () => void;
}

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
 * Communities infinite.
 *
 * `GET /tournaments/{tournamentId}/communities` (`communityEndpoints.list`).
 * Query hook; it stays disabled until its id arguments are set.
 */
export function useCommunitiesInfinite(
  options: UseCommunitiesInfiniteOptions,
): CommunitiesInfiniteResult {
  const { tournamentId, search = "", includeDeleted = false, limit = DEFAULT_PAGE_SIZE } = options;

  const query = useInfiniteList<Community>({
    queryKey: queryKeys.getCommunities(tournamentId, {
      page_size: limit,
      search,
      include_deleted: includeDeleted,
    }),
    fetchPage: (page) =>
      getCommunities(tournamentId, {
        page,
        page_size: limit,
        search,
        include_deleted: includeDeleted,
      }),
    enabled: !!tournamentId,
    limit,
  });

  return {
    communities: query.items,
    isLoading: query.isLoading,
    isLoadingMore: query.isLoadingMore,
    hasMore: query.hasMore,
    loadMore: query.loadMore,
  };
}
