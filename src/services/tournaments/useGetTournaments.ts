import { useQuery } from "@tanstack/react-query";
import { tournamentEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { Tournament, ListTournamentsQuery } from "@/types/tournaments";
import type { ListResponse } from "@/types/common";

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
 * Get tournaments.
 *
 * `GET /tournaments` (`tournamentEndpoints.list`).
 * Query hook.
 */
export const useGetTournaments = (query?: ListTournamentsQuery) => {
  const { data, isLoading, isError } = useQuery({
    queryKey: queryKeys.getTournaments(query),
    queryFn: () => getTournaments(query),
  });

  return { data, isLoading, isError };
};
