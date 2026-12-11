import { useQuery } from "@tanstack/react-query";
import { prizeRankEndpoints } from "@/services/endpoints";
import { fetchAllPages, getAuthHeaders, handleResponse, MAX_PAGE_SIZE } from "../utils";
import { queryKeys } from "./queryKeys";
import type { ListPrizeRanksQuery, ListPrizeRanksResponse } from "@/types/prize";

async function getPrizeRanks(
  tournamentId: string,
  query?: ListPrizeRanksQuery,
): Promise<ListPrizeRanksResponse> {
  if (query?.all)
    return fetchAllPages((page) =>
      getPrizeRanks(tournamentId, { ...query, all: false, page, page_size: MAX_PAGE_SIZE }),
    );
  const params = new URLSearchParams();
  if (query?.page) params.set("page", String(query.page));
  if (query?.page_size) params.set("page_size", String(query.page_size));
  if (query?.include_deleted) params.set("include_deleted", String(query.include_deleted));

  const response = await fetch(`${prizeRankEndpoints.list(tournamentId)}?${params.toString()}`, {
    headers: getAuthHeaders(),
  });

  return handleResponse<ListPrizeRanksResponse>(response);
}

/**
 * Get prize ranks (paginated).
 *
 * `GET /tournaments/{tournamentId}/prize-ranks` (`prizeRankEndpoints.list`).
 * Query hook; it stays disabled until its id arguments are set. Pass `all: true` to merge every page.
 */
export const useGetPrizeRanks = (tournamentId: string, query?: ListPrizeRanksQuery) => {
  return useQuery({
    queryKey: queryKeys.getPrizeRanks(tournamentId, query),
    queryFn: () => getPrizeRanks(tournamentId, query),
    enabled: !!tournamentId,
  });
};
