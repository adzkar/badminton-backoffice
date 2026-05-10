import { useQuery } from "@tanstack/react-query";
import { playerRegistrationEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { RegistrationSummary } from "@/types/player-registration";

// TODO: verify response format — may need DetailResponse<RegistrationSummary> wrapper
async function getRegistrationSummary(tournamentId: string): Promise<RegistrationSummary> {
  const response = await fetch(playerRegistrationEndpoints.summary(tournamentId), {
    headers: getAuthHeaders(),
  });

  return handleResponse<RegistrationSummary>(response);
}

export const useGetRegistrationSummary = (tournamentId: string) => {
  return useQuery({
    queryKey: queryKeys.getRegistrationSummary(tournamentId),
    queryFn: () => getRegistrationSummary(tournamentId),
    enabled: !!tournamentId,
  });
};
