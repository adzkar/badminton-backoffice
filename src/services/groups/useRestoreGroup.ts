import { useMutation } from "@tanstack/react-query";
import { groupEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { Group } from "@/types/groups";
import type { DetailResponse } from "@/types/common";

async function restoreGroup(tournamentId: string, id: string): Promise<DetailResponse<Group>> {
  const response = await fetch(groupEndpoints.restore(tournamentId, id), {
    method: "POST",
    headers: getAuthHeaders(),
  });

  return handleResponse<DetailResponse<Group>>(response);
}

/**
 * Restore group.
 *
 * `POST /tournaments/{tournamentId}/groups/{id}/restore` (`groupEndpoints.restore`).
 * Mutation hook: the caller invalidates related queries and shows feedback in `onSuccess`/`onError`
 * (see `docs/map/services.md`).
 */
export const useRestoreGroup = (tournamentId: string) => {
  return useMutation({
    mutationFn: (id: string) => restoreGroup(tournamentId, id),
  });
};
