import { useQuery } from "@tanstack/react-query";
import { useState, useEffect, useCallback } from "react";
import { courtEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { Court, ListCourtsQuery } from "@/types/courts";
import type { ListResponse } from "@/types/common";

const DEFAULT_PAGE_SIZE = 20;

interface UseCourtsInfiniteOptions {
  tournamentId: string;
  search?: string;
  includeDeleted?: boolean;
  limit?: number;
}

interface CourtsInfiniteResult {
  courts: Court[];
  isLoading: boolean;
  isLoadingMore: boolean;
  hasMore: boolean;
  loadMore: () => void;
}

async function getCourts(
  tournamentId: string,
  query?: ListCourtsQuery,
): Promise<ListResponse<Court>> {
  const params = new URLSearchParams();
  if (query?.page) params.set("page", String(query.page));
  if (query?.page_size) params.set("page_size", String(query.page_size));
  if (query?.search) params.set("search", query.search);
  if (query?.include_deleted) params.set("include_deleted", String(query.include_deleted));

  const url = `${courtEndpoints.list(tournamentId)}?${params.toString()}`;

  const response = await fetch(url, {
    headers: getAuthHeaders(),
  });

  return handleResponse<ListResponse<Court>>(response);
}

/**
 * Courts infinite.
 *
 * `GET /tournaments/{tournamentId}/courts` (`courtEndpoints.list`).
 * Query hook; it stays disabled until its id arguments are set.
 */
export function useCourtsInfinite(options: UseCourtsInfiniteOptions): CourtsInfiniteResult {
  const { tournamentId, search = "", includeDeleted = false, limit = DEFAULT_PAGE_SIZE } = options;
  const [page, setPage] = useState(1);
  const [allCourts, setAllCourts] = useState<Court[]>([]);

  useEffect(() => {
    setPage(1);
  }, [search, includeDeleted]);

  const query = useQuery({
    queryKey: queryKeys.getCourts(tournamentId, {
      page,
      page_size: limit,
      search,
      include_deleted: includeDeleted,
    }),
    queryFn: () =>
      getCourts(tournamentId, {
        page,
        page_size: limit,
        search,
        include_deleted: includeDeleted,
      }),
    enabled: !!tournamentId,
  });

  useEffect(() => {
    if (query.data) {
      const items = query.data.data.items;
      if (page === 1) {
        setAllCourts(items);
      } else {
        setAllCourts((prev) => [...prev, ...items]);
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
    courts: allCourts,
    isLoading: query.isLoading && page === 1,
    isLoadingMore: query.isFetching && page > 1,
    hasMore,
    loadMore,
  };
}
