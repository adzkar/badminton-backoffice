import { useQuery } from "@tanstack/react-query";
import { courtEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { Court } from "@/types/courts";
import type { DetailResponse } from "@/types/common";

async function getCourt(tournamentId: string, id: string): Promise<DetailResponse<Court>> {
  const response = await fetch(courtEndpoints.getById(tournamentId, id), {
    headers: getAuthHeaders(),
  });

  return handleResponse<DetailResponse<Court>>(response);
}

/**
 * Get court.
 *
 * `GET /tournaments/{tournamentId}/courts/{id}` (`courtEndpoints.getById`).
 * Query hook; it stays disabled until its id arguments are set.
 */
export const useGetCourt = (tournamentId: string, id: string) => {
  return useQuery({
    queryKey: queryKeys.getCourt(tournamentId, id),
    queryFn: () => getCourt(tournamentId, id),
    enabled: !!tournamentId && !!id,
  });
};
