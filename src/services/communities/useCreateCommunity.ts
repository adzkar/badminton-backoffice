import { useMutation } from "@tanstack/react-query";
import { communityEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { Community, CreateCommunityRequest } from "@/types/communities";
import type { DetailResponse } from "@/types/common";

async function createCommunity(
  tournamentId: string,
  data: CreateCommunityRequest,
): Promise<DetailResponse<Community>> {
  const response = await fetch(communityEndpoints.create(tournamentId), {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  return handleResponse<DetailResponse<Community>>(response);
}

/**
 * Create community.
 *
 * `POST /tournaments/{tournamentId}/communities` (`communityEndpoints.create`).
 * Mutation hook: the caller invalidates related queries and shows feedback in `onSuccess`/`onError`
 * (see `docs/map/services.md`).
 */
export const useCreateCommunity = (tournamentId: string) => {
  return useMutation({
    mutationFn: (data: CreateCommunityRequest) => createCommunity(tournamentId, data),
  });
};
