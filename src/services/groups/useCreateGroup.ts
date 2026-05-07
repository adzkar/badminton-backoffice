import { useMutation, useQueryClient } from "@tanstack/react-query";
import { groupEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { Group, CreateGroupRequest } from "@/types/groups";

async function createGroup(tournamentId: string, data: CreateGroupRequest): Promise<Group> {
  const response = await fetch(groupEndpoints.create(tournamentId), {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  return handleResponse<Group>(response);
}

export const useCreateGroup = (tournamentId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateGroupRequest) => createGroup(tournamentId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.getGroups(tournamentId) });
    },
  });
};
