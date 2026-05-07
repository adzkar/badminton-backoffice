import { useQuery } from "@tanstack/react-query";
import { groupEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { Group } from "@/types/groups";

async function getGroup(tournamentId: string, id: string): Promise<Group> {
  const response = await fetch(groupEndpoints.getById(tournamentId, id), {
    headers: getAuthHeaders(),
  });

  return handleResponse<Group>(response);
}

export const useGetGroup = (tournamentId: string, id: string) => {
  return useQuery({
    queryKey: queryKeys.getGroup(tournamentId, id),
    queryFn: () => getGroup(tournamentId, id),
    enabled: !!tournamentId && !!id,
  });
};
