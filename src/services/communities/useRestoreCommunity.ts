import { useMutation } from "@tanstack/react-query";
import { communityEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { Community } from "@/types/communities";
import type { DetailResponse } from "@/types/common";

async function restoreCommunity(
  tournamentId: string,
  id: string,
): Promise<DetailResponse<Community>> {
  const response = await fetch(communityEndpoints.restore(tournamentId, id), {
    method: "POST",
    headers: getAuthHeaders(),
  });

  return handleResponse<DetailResponse<Community>>(response);
}

/**
 * Restore community.
 *
 * `POST /tournaments/{tournamentId}/communities/{id}/restore` (`communityEndpoints.restore`).
 * Mutation hook: the caller invalidates related queries and shows feedback in `onSuccess`/`onError`
 * (see `docs/map/services.md`).
 */
export const useRestoreCommunity = (tournamentId: string) => {
  return useMutation({
    mutationFn: (id: string) => restoreCommunity(tournamentId, id),
  });
};
