import { useQuery } from "@tanstack/react-query";
import { groupEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { GroupStanding } from "@/types/group-standings";
import { DetailResponse } from "@/types/common";

async function getGroupStandings(
  tournamentId: string,
  groupId: string,
): Promise<DetailResponse<GroupStanding[]>> {
  const response = await fetch(groupEndpoints.groupStandings(tournamentId, groupId), {
    headers: getAuthHeaders(),
  });

  return handleResponse<DetailResponse<GroupStanding[]>>(response);
}

/**
 * Get group standings.
 *
 * `GET /tournaments/{tournamentId}/groups/{groupId}/standings` (`groupEndpoints.groupStandings`).
 * Query hook; it stays disabled until its id arguments are set.
 */
export const useGetGroupStandings = (tournamentId: string, groupId: string) => {
  return useQuery({
    queryKey: queryKeys.getGroupStandings(tournamentId, groupId),
    queryFn: () => getGroupStandings(tournamentId, groupId),
    enabled: !!tournamentId && !!groupId,
  });
};
