import { useMutation, useQueryClient } from "@tanstack/react-query";
import { groupEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { Group, UpdateGroupRequest } from "@/types/groups";

async function updateGroup(
  tournamentId: string,
  id: string,
  data: UpdateGroupRequest,
): Promise<Group> {
  const response = await fetch(groupEndpoints.update(tournamentId, id), {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  return handleResponse<Group>(response);
}

export const useUpdateGroup = (tournamentId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateGroupRequest }) =>
      updateGroup(tournamentId, id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.getGroups(tournamentId) });
      queryClient.invalidateQueries({
        queryKey: queryKeys.getGroup(tournamentId, variables.id),
      });
    },
  });
};
