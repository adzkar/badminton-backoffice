import { useQuery } from "@tanstack/react-query";
import { useState, useEffect, useCallback } from "react";
import { communityEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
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
  const [page, setPage] = useState(1);
  const [allCommunities, setAllCommunities] = useState<Community[]>([]);

  // Reset page when filters change
  useEffect(() => {
    setPage(1);
  }, [search, includeDeleted]);

  const query = useQuery({
    queryKey: queryKeys.getCommunities(tournamentId, {
      page,
      page_size: limit,
      search,
      include_deleted: includeDeleted,
    }),
    queryFn: () =>
      getCommunities(tournamentId, {
        page,
        page_size: limit,
        search,
        include_deleted: includeDeleted,
      }),
    enabled: !!tournamentId,
  });

  // Accumulate data for infinite scroll
  useEffect(() => {
    if (query.data) {
      const items = query.data.data.items;
      if (page === 1) {
        setAllCommunities(items);
      } else {
        setAllCommunities((prev) => [...prev, ...items]);
      }
    }
  }, [query.data, page]);

  const loadMore = useCallback(() => {
    if (!query.isFetching && query.data && query.data.data.items.length === limit) {
      setPage((p) => p + 1);
    }
  }, [query.isFetching, query.data, limit]);

  const hasMore = query.data ? query.data.data.items.length === limit : false;

  return {
    communities: allCommunities,
    isLoading: query.isLoading && page === 1,
    isLoadingMore: query.isFetching && page > 1,
    hasMore,
    loadMore,
  };
}
