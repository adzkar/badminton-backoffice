import { useMutation, useQueryClient } from "@tanstack/react-query";
import { groupEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { Group } from "@/types/groups";

async function restoreGroup(tournamentId: string, id: string): Promise<Group> {
  const response = await fetch(groupEndpoints.restore(tournamentId, id), {
    method: "POST",
    headers: getAuthHeaders(),
  });

  return handleResponse<Group>(response);
}

export const useRestoreGroup = (tournamentId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => restoreGroup(tournamentId, id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.getGroups(tournamentId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.getGroup(tournamentId, id) });
    },
  });
};
