import { useQuery } from "@tanstack/react-query";
import { groupEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { AllGroupStandings } from "@/types/group-standings";

// TODO: verify response format — may need ListResponse<AllGroupStandings> or DetailResponse wrapper
async function getAllGroupStandings(tournamentId: string): Promise<AllGroupStandings[]> {
  const response = await fetch(groupEndpoints.standings(tournamentId), {
    headers: getAuthHeaders(),
  });

  return handleResponse<AllGroupStandings[]>(response);
}

export const useGetAllGroupStandings = (tournamentId: string) => {
  return useQuery({
    queryKey: queryKeys.getAllGroupStandings(tournamentId),
    queryFn: () => getAllGroupStandings(tournamentId),
    enabled: !!tournamentId,
  });
};
