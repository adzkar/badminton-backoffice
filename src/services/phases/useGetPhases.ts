import { useQuery } from "@tanstack/react-query";
import { phaseEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { Phase, ListPhasesQuery } from "@/types/phases";
import type { ListResponse } from "@/types/common";

async function getPhases(
  tournamentId: string,
  query?: ListPhasesQuery,
): Promise<ListResponse<Phase>> {
  const params = new URLSearchParams();
  if (query?.page) params.set("page", String(query.page));
  if (query?.page_size) params.set("page_size", String(query.page_size));
  if (query?.search) params.set("search", query.search);

  const url = `${phaseEndpoints.list(tournamentId)}?${params.toString()}`;

  const response = await fetch(url, {
    headers: getAuthHeaders(),
  });

  return handleResponse<ListResponse<Phase>>(response);
}

/**
 * Get phases.
 *
 * `GET /tournaments/{tournamentId}/phases` (`phaseEndpoints.list`).
 * Query hook; it stays disabled until its id arguments are set.
 */
export const useGetPhases = (tournamentId: string, query?: ListPhasesQuery) => {
  return useQuery({
    queryKey: queryKeys.getPhases(tournamentId, query),
    queryFn: () => getPhases(tournamentId, query),
    enabled: !!tournamentId,
  });
};
