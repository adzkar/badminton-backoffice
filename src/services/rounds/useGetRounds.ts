import { useQuery } from "@tanstack/react-query";
import { roundEndpoints } from "@/services/endpoints";
import { fetchAllPages, getAuthHeaders, handleResponse, MAX_PAGE_SIZE } from "../utils";
import { queryKeys } from "./queryKeys";
import type { Round, ListRoundsQuery } from "@/types/rounds";
import type { ListResponse } from "@/types/common";

async function getRounds(phaseId: string, query?: ListRoundsQuery): Promise<ListResponse<Round>> {
  if (query?.all)
    return fetchAllPages((page) =>
      getRounds(phaseId, { ...query, all: false, page, page_size: MAX_PAGE_SIZE }),
    );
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
 * Get rounds.
 *
 * `GET /phases/{phaseId}/rounds` (`roundEndpoints.list`).
 * Query hook; it stays disabled until its id arguments are set.
 */
export const useGetRounds = (phaseId: string, query?: ListRoundsQuery) => {
  return useQuery({
    queryKey: queryKeys.getRounds(phaseId, query),
    queryFn: () => getRounds(phaseId, query),
    enabled: !!phaseId,
  });
};
