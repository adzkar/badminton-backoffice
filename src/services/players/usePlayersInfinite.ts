import { playerEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { useInfiniteList } from "../useInfiniteList";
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

  const query = useInfiniteList<Player>({
    queryKey: queryKeys.getPlayers(tournamentId, {
      page_size: limit,
      search,
      include_deleted: includeDeleted,
    }),
    fetchPage: (page) =>
      getPlayers(tournamentId, {
        page,
        page_size: limit,
        search,
        include_deleted: includeDeleted,
      }),
    enabled: !!tournamentId,
    limit,
  });

  return {
    players: query.items,
    isLoading: query.isLoading,
    isLoadingMore: query.isLoadingMore,
    hasMore: query.hasMore,
    loadMore: query.loadMore,
  };
}
