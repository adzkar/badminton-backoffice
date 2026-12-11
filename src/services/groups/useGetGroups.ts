import { useQuery } from "@tanstack/react-query";
import { groupEndpoints } from "@/services/endpoints";
import { fetchAllPages, getAuthHeaders, handleResponse, MAX_PAGE_SIZE } from "../utils";
import { queryKeys } from "./queryKeys";
import type { Group, ListGroupsQuery } from "@/types/groups";
import type { ListResponse } from "@/types/common";

async function getGroups(
  tournamentId: string,
  query?: ListGroupsQuery,
): Promise<ListResponse<Group>> {
  if (query?.all)
    return fetchAllPages((page) =>
      getGroups(tournamentId, { ...query, all: false, page, page_size: MAX_PAGE_SIZE }),
    );
  const params = new URLSearchParams();
  if (query?.page) params.set("page", String(query.page));
  if (query?.page_size) params.set("page_size", String(query.page_size));
  if (query?.search) params.set("search", query.search);
  if (query?.include_deleted) params.set("include_deleted", String(query.include_deleted));

  const url = `${groupEndpoints.list(tournamentId)}?${params.toString()}`;

  const response = await fetch(url, {
    headers: getAuthHeaders(),
  });

  return handleResponse<ListResponse<Group>>(response);
}

/**
 * Get groups.
 *
 * `GET /tournaments/{tournamentId}/groups` (`groupEndpoints.list`).
 * Query hook; it stays disabled until its id arguments are set.
 */
export const useGetGroups = (tournamentId: string, query?: ListGroupsQuery) => {
  return useQuery({
    queryKey: queryKeys.getGroups(tournamentId, query),
    queryFn: () => getGroups(tournamentId, query),
    enabled: !!tournamentId,
  });
};
