import { useQuery } from "@tanstack/react-query";
import { useState, useEffect, useCallback } from "react";
import { playerEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { Player, ListPlayersQuery } from "@/types/players";
import type { ListResponse } from "@/types/common";

const DEFAULT_PAGE_SIZE = 20;

interface UsePlayersInfiniteOptions {
  tournamentId: string;
  search?: string;
  includeDeleted?: boolean;
  limit?: number;
}

interface PlayersInfiniteResult {
  players: Player[];
  isLoading: boolean;
  isLoadingMore: boolean;
  hasMore: boolean;
  loadMore: () => void;
}

async function getPlayers(
  tournamentId: string,
  query?: ListPlayersQuery,
): Promise<ListResponse<Player>> {
  const params = new URLSearchParams();
  if (query?.page) params.set("page", String(query.page));
  if (query?.page_size) params.set("page_size", String(query.page_size));
  if (query?.search) params.set("search", query.search);
  if (query?.include_deleted) params.set("include_deleted", String(query.include_deleted));
  if (query?.community_id) params.set("community_id", query.community_id);

  const url = `${playerEndpoints.list(tournamentId)}?${params.toString()}`;

  const response = await fetch(url, {
    headers: getAuthHeaders(),
  });

  return handleResponse<ListResponse<Player>>(response);
}

/**
 * Players infinite.
 *
 * `GET /tournaments/{tournamentId}/players` (`playerEndpoints.list`).
 * Query hook; it stays disabled until its id arguments are set.
 */
export function usePlayersInfinite(options: UsePlayersInfiniteOptions): PlayersInfiniteResult {
  const { tournamentId, search = "", includeDeleted = false, limit = DEFAULT_PAGE_SIZE } = options;
  const [page, setPage] = useState(1);
  const [allPlayers, setAllPlayers] = useState<Player[]>([]);

  // Reset page when filters change
  useEffect(() => {
    setPage(1);
  }, [search, includeDeleted]);

  const query = useQuery({
    queryKey: queryKeys.getPlayers(tournamentId, {
      page,
      page_size: limit,
      search,
      include_deleted: includeDeleted,
    }),
    queryFn: () =>
      getPlayers(tournamentId, {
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
        setAllPlayers(items);
      } else {
        setAllPlayers((prev) => [...prev, ...items]);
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
    players: allPlayers,
    isLoading: query.isLoading && page === 1,
    isLoadingMore: query.isFetching && page > 1,
    hasMore,
    loadMore,
  };
}
