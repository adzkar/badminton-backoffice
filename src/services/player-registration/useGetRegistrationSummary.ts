import { useQuery } from "@tanstack/react-query";
import { playerRegistrationEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { RegistrationSummary } from "@/types/player-registration";
import { DetailResponse } from "@/types/common";

async function getRegistrationSummary(
  tournamentId: string,
): Promise<DetailResponse<RegistrationSummary>> {
  const response = await fetch(playerRegistrationEndpoints.summary(tournamentId), {
    headers: getAuthHeaders(),
  });

  return handleResponse<DetailResponse<RegistrationSummary>>(response);
}

/**
 * Get registration summary.
 *
 * `GET /tournaments/{tournamentId}/player-registrations/summary` (`playerRegistrationEndpoints.summary`).
 * Query hook; it stays disabled until its id arguments are set.
 */
export const useGetRegistrationSummary = (tournamentId: string) => {
  return useQuery({
    queryKey: queryKeys.getRegistrationSummary(tournamentId),
    queryFn: () => getRegistrationSummary(tournamentId),
    enabled: !!tournamentId,
  });
};
