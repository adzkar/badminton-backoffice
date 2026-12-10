import { useMutation } from "@tanstack/react-query";
import { groupEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { Group, CreateGroupRequest } from "@/types/groups";
import type { DetailResponse } from "@/types/common";

async function createGroup(
  tournamentId: string,
  data: CreateGroupRequest,
): Promise<DetailResponse<Group>> {
  const response = await fetch(groupEndpoints.create(tournamentId), {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  return handleResponse<DetailResponse<Group>>(response);
}

/**
 * Create group.
 *
 * `POST /tournaments/{tournamentId}/groups` (`groupEndpoints.create`).
 * Mutation hook: the caller invalidates related queries and shows feedback in `onSuccess`/`onError`
 * (see `docs/map/services.md`).
 */
export const useCreateGroup = (tournamentId: string) => {
  return useMutation({
    mutationFn: (data: CreateGroupRequest) => createGroup(tournamentId, data),
  });
};
