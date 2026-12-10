import { useMutation } from "@tanstack/react-query";
import { communityEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { Community, UpdateCommunityRequest } from "@/types/communities";
import type { DetailResponse } from "@/types/common";

async function updateCommunity(
  tournamentId: string,
  id: string,
  data: UpdateCommunityRequest,
): Promise<DetailResponse<Community>> {
  const response = await fetch(communityEndpoints.update(tournamentId, id), {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  return handleResponse<DetailResponse<Community>>(response);
}

/**
 * Update community.
 *
 * `PUT /tournaments/{tournamentId}/communities/{id}` (`communityEndpoints.update`).
 * Mutation hook: the caller invalidates related queries and shows feedback in `onSuccess`/`onError`
 * (see `docs/map/services.md`).
 */
export const useUpdateCommunity = (tournamentId: string) => {
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateCommunityRequest }) =>
      updateCommunity(tournamentId, id, data),
  });
};
