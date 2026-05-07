import { useMutation } from "@tanstack/react-query";
import { communityEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { Community, UpdateCommunityRequest } from "@/types/communities";

async function updateCommunity(
  tournamentId: string,
  id: string,
  data: UpdateCommunityRequest,
): Promise<Community> {
  const response = await fetch(communityEndpoints.update(tournamentId, id), {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  return handleResponse<Community>(response);
}

export const useUpdateCommunity = (tournamentId: string) => {
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateCommunityRequest }) =>
      updateCommunity(tournamentId, id, data),
  });
};
