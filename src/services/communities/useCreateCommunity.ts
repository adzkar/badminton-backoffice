import { useMutation } from "@tanstack/react-query";
import { communityEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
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
  return useMutation({
    mutationFn: (data: CreateCommunityRequest) => createCommunity(tournamentId, data),
  });
};
