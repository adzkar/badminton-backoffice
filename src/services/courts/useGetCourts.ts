import { useQuery } from "@tanstack/react-query";
import { courtEndpoints } from "@/services/endpoints";
import { fetchAllPages, getAuthHeaders, handleResponse, MAX_PAGE_SIZE } from "../utils";
import { queryKeys } from "./queryKeys";
import type { Court, ListCourtsQuery } from "@/types/courts";
import type { ListResponse } from "@/types/common";

async function getCourts(
  tournamentId: string,
  query?: ListCourtsQuery,
): Promise<ListResponse<Court>> {
  if (query?.all)
    return fetchAllPages((page) =>
      getCourts(tournamentId, { ...query, all: false, page, page_size: MAX_PAGE_SIZE }),
    );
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
 * Get courts.
 *
 * `GET /tournaments/{tournamentId}/courts` (`courtEndpoints.list`).
 * Query hook; it stays disabled until its id arguments are set.
 */
export const useGetCourts = (tournamentId: string, query?: ListCourtsQuery) => {
  return useQuery({
    queryKey: queryKeys.getCourts(tournamentId, query),
    queryFn: () => getCourts(tournamentId, query),
    enabled: !!tournamentId,
  });
};
