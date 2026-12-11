import { useQuery } from "@tanstack/react-query";
import { useState, useEffect, useCallback } from "react";
import { tournamentEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { Tournament, ListTournamentsQuery } from "@/types/tournaments";
import type { ListResponse } from "@/types/common";

const DEFAULT_PAGE_SIZE = 20;

interface UseTournamentsInfiniteOptions {
  search?: string;
  limit?: number;
  includeDeleted?: boolean;
}

interface TournamentsInfiniteResult {
  tournaments: Tournament[];
  isLoading: boolean;
  isLoadingMore: boolean;
  hasMore: boolean;
  loadMore: () => void;
}

async function getTournaments(query?: ListTournamentsQuery): Promise<ListResponse<Tournament>> {
  const params = new URLSearchParams();
  if (query?.page) params.set("page", String(query.page));
  if (query?.page_size) params.set("page_size", String(query.page_size));
  if (query?.search) params.set("search", query.search);
  if (query?.include_deleted) params.set("include_deleted", String(query.include_deleted));

  const url = `${tournamentEndpoints.list()}?${params.toString()}`;

  const response = await fetch(url, {
    headers: getAuthHeaders(),
  });

  return handleResponse<ListResponse<Tournament>>(response);
}

/**
 * Tournaments infinite.
 *
 * `GET /tournaments` (`tournamentEndpoints.list`).
 * Query hook.
 */
export function useTournamentsInfinite(
  options: UseTournamentsInfiniteOptions = {},
): TournamentsInfiniteResult {
  const { search = "", limit = DEFAULT_PAGE_SIZE, includeDeleted = false } = options;
  const [page, setPage] = useState(1);
  const [allTournaments, setAllTournaments] = useState<Tournament[]>([]);

  // Reset page when filters change
  useEffect(() => {
    setPage(1);
  }, [search, includeDeleted]);

  const query = useQuery({
    queryKey: queryKeys.getTournaments({
      page,
      page_size: limit,
      search,
      include_deleted: includeDeleted,
    }),
    queryFn: () =>
      getTournaments({
        page,
        page_size: limit,
        search,
        include_deleted: includeDeleted,
      }),
  });

  // Accumulate data for infinite scroll
  useEffect(() => {
    if (query.data) {
      const items = query.data.data.items;
      if (page === 1) {
        setAllTournaments(items);
      } else {
        setAllTournaments((prev) => [...prev, ...items]);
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
    tournaments: allTournaments,
    isLoading: query.isLoading && page === 1,
    isLoadingMore: query.isFetching && page > 1,
    hasMore,
    loadMore,
  };
}
