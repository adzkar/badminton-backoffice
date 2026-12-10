import { useQuery } from "@tanstack/react-query";
import { groupEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { Group } from "@/types/groups";
import type { DetailResponse } from "@/types/common";

async function getGroup(tournamentId: string, id: string): Promise<DetailResponse<Group>> {
  const response = await fetch(groupEndpoints.getById(tournamentId, id), {
    headers: getAuthHeaders(),
  });

  return handleResponse<DetailResponse<Group>>(response);
}

/**
 * Get group.
 *
 * `GET /tournaments/{tournamentId}/groups/{id}` (`groupEndpoints.getById`).
 * Query hook; it stays disabled until its id arguments are set.
 */
export const useGetGroup = (tournamentId: string, id: string) => {
  return useQuery({
    queryKey: queryKeys.getGroup(tournamentId, id),
    queryFn: () => getGroup(tournamentId, id),
    enabled: !!tournamentId && !!id,
  });
};
