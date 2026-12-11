import { tournamentEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { useInfiniteList } from "../useInfiniteList";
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

  const query = useInfiniteList<Tournament>({
    queryKey: queryKeys.getTournaments({
      page_size: limit,
      search,
      include_deleted: includeDeleted,
    }),
    fetchPage: (page) =>
      getTournaments({
        page,
        page_size: limit,
        search,
        include_deleted: includeDeleted,
      }),
    limit,
  });

  return {
    tournaments: query.items,
    isLoading: query.isLoading,
    isLoadingMore: query.isLoadingMore,
    hasMore: query.hasMore,
    loadMore: query.loadMore,
  };
}
