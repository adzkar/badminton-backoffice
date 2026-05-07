import { useMutation, useQueryClient } from "@tanstack/react-query";
import { communityEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { Community, CreateCommunityRequest } from "@/types/communities";

async function createCommunity(
  tournamentId: string,
  data: CreateCommunityRequest,
): Promise<Community> {
  const response = await fetch(communityEndpoints.create(tournamentId), {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  return handleResponse<Community>(response);
}

export const useCreateCommunity = (tournamentId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateCommunityRequest) => createCommunity(tournamentId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.getCommunities(tournamentId) });
    },
  });
};
