import { roundEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { useInfiniteList } from "../useInfiniteList";
import { queryKeys } from "./queryKeys";
import type { Round, ListRoundsQuery } from "@/types/rounds";
import type { ListResponse } from "@/types/common";

const DEFAULT_PAGE_SIZE = 20;

interface UseRoundsInfiniteOptions {
  phaseId: string;
  search?: string;
  includeDeleted?: boolean;
  limit?: number;
}

interface RoundsInfiniteResult {
  rounds: Round[];
  isLoading: boolean;
  isLoadingMore: boolean;
  hasMore: boolean;
  loadMore: () => void;
}

async function getRounds(phaseId: string, query?: ListRoundsQuery): Promise<ListResponse<Round>> {
  const params = new URLSearchParams();
  if (query?.page) params.set("page", String(query.page));
  if (query?.page_size) params.set("page_size", String(query.page_size));
  if (query?.search) params.set("search", query.search);
  if (query?.include_deleted) params.set("include_deleted", String(query.include_deleted));

  const url = `${roundEndpoints.list(phaseId)}?${params.toString()}`;

  const response = await fetch(url, {
    headers: getAuthHeaders(),
  });

  return handleResponse<ListResponse<Round>>(response);
}

/**
 * Rounds infinite.
 *
 * `GET /phases/{phaseId}/rounds` (`roundEndpoints.list`).
 * Query hook; it stays disabled until its id arguments are set.
 */
export function useRoundsInfinite(options: UseRoundsInfiniteOptions): RoundsInfiniteResult {
  const { phaseId, search = "", includeDeleted = false, limit = DEFAULT_PAGE_SIZE } = options;

  const query = useInfiniteList<Round>({
    queryKey: queryKeys.getRounds(phaseId, {
      page_size: limit,
      search,
      include_deleted: includeDeleted,
    }),
    fetchPage: (page) =>
      getRounds(phaseId, {
        page,
        page_size: limit,
        search,
        include_deleted: includeDeleted,
      }),
    enabled: !!phaseId,
    limit,
  });

  return {
    rounds: query.items,
    isLoading: query.isLoading,
    isLoadingMore: query.isLoadingMore,
    hasMore: query.hasMore,
    loadMore: query.loadMore,
  };
}
