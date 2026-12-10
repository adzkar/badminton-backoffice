import { useQuery } from "@tanstack/react-query";
import { tournamentEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { Tournament } from "@/types/tournaments";
import type { DetailResponse } from "@/types/common";

async function getTournament(id: string): Promise<DetailResponse<Tournament>> {
  const response = await fetch(tournamentEndpoints.getById(id), {
    headers: getAuthHeaders(),
  });

  return handleResponse<DetailResponse<Tournament>>(response);
}

/**
 * Get tournament.
 *
 * `GET /tournaments/{id}` (`tournamentEndpoints.getById`).
 * Query hook; it stays disabled until its id arguments are set.
 */
export const useGetTournament = (id: string) => {
  return useQuery({
    queryKey: queryKeys.getTournament(id),
    queryFn: () => getTournament(id),
    enabled: !!id,
  });
};
