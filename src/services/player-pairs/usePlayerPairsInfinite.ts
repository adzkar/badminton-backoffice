import { playerPairEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { useInfiniteList } from "../useInfiniteList";
import { queryKeys } from "./queryKeys";
import type { PlayerPair, ListPlayerPairsQuery } from "@/types/player-pairs";
import type { ListResponse } from "@/types/common";

const DEFAULT_PAGE_SIZE = 20;

interface UsePlayerPairsInfiniteOptions {
  tournamentId: string;
  search?: string;
  includeDeleted?: boolean;
  limit?: number;
}

interface PlayerPairsInfiniteResult {
  playerPairs: PlayerPair[];
  isLoading: boolean;
  isLoadingMore: boolean;
  hasMore: boolean;
  loadMore: () => void;
}

async function getPlayerPairs(
  tournamentId: string,
  query?: ListPlayerPairsQuery,
): Promise<ListResponse<PlayerPair>> {
  const params = new URLSearchParams();
  if (query?.page) params.set("page", String(query.page));
  if (query?.page_size) params.set("page_size", String(query.page_size));
  if (query?.search) params.set("search", query.search);
  if (query?.include_deleted) params.set("include_deleted", String(query.include_deleted));

  const url = `${playerPairEndpoints.list(tournamentId)}?${params.toString()}`;

  const response = await fetch(url, {
    headers: getAuthHeaders(),
  });

  return handleResponse<ListResponse<PlayerPair>>(response);
}

/**
 * Player pairs infinite.
 *
 * `GET /tournaments/{tournamentId}/player-pairs` (`playerPairEndpoints.list`).
 * Query hook; it stays disabled until its id arguments are set.
 */
export function usePlayerPairsInfinite(
  options: UsePlayerPairsInfiniteOptions,
): PlayerPairsInfiniteResult {
  const { tournamentId, search = "", includeDeleted = false, limit = DEFAULT_PAGE_SIZE } = options;

  const query = useInfiniteList<PlayerPair>({
    queryKey: queryKeys.getPlayerPairs(tournamentId, {
      page_size: limit,
      search,
      include_deleted: includeDeleted,
    }),
    fetchPage: (page) =>
      getPlayerPairs(tournamentId, {
        page,
        page_size: limit,
        search,
        include_deleted: includeDeleted,
      }),
    enabled: !!tournamentId,
    limit,
  });

  return {
    playerPairs: query.items,
    isLoading: query.isLoading,
    isLoadingMore: query.isLoadingMore,
    hasMore: query.hasMore,
    loadMore: query.loadMore,
  };
}
