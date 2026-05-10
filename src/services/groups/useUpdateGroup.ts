import { useMutation } from "@tanstack/react-query";
import { groupEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { Group, UpdateGroupRequest } from "@/types/groups";
import type { DetailResponse } from "@/types/common";

async function updateGroup(
  tournamentId: string,
  id: string,
  data: UpdateGroupRequest,
): Promise<DetailResponse<Group>> {
  const response = await fetch(groupEndpoints.update(tournamentId, id), {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  return handleResponse<DetailResponse<Group>>(response);
}

export const useUpdateGroup = (tournamentId: string) => {
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateGroupRequest }) =>
      updateGroup(tournamentId, id, data),
  });
};
