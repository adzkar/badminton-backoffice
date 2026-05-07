import { useMutation } from "@tanstack/react-query";
import { groupEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { Group } from "@/types/groups";

async function restoreGroup(tournamentId: string, id: string): Promise<Group> {
  const response = await fetch(groupEndpoints.restore(tournamentId, id), {
    method: "POST",
    headers: getAuthHeaders(),
  });

  return handleResponse<Group>(response);
}

export const useRestoreGroup = (tournamentId: string) => {
  return useMutation({
    mutationFn: (id: string) => restoreGroup(tournamentId, id),
  });
};
