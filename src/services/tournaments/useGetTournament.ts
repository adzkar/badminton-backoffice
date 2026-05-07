import { useQuery } from "@tanstack/react-query";
import { tournamentEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { Tournament } from "@/types/tournaments";

async function getTournament(id: string): Promise<Tournament> {
  const response = await fetch(tournamentEndpoints.getById(id), {
    headers: getAuthHeaders(),
  });

  return handleResponse<Tournament>(response);
}

export const useGetTournament = (id: string) => {
  return useQuery({
    queryKey: queryKeys.getTournament(id),
    queryFn: () => getTournament(id),
    enabled: !!id,
  });
};
