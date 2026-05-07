import { useQuery } from "@tanstack/react-query";
import { communityEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { Community } from "@/types/communities";

async function getCommunity(tournamentId: string, id: string): Promise<Community> {
  const response = await fetch(communityEndpoints.getById(tournamentId, id), {
    headers: getAuthHeaders(),
  });

  return handleResponse<Community>(response);
}

export const useGetCommunity = (tournamentId: string, id: string) => {
  return useQuery({
    queryKey: queryKeys.getCommunity(tournamentId, id),
    queryFn: () => getCommunity(tournamentId, id),
    enabled: !!tournamentId && !!id,
  });
};
