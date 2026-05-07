import { useMutation, useQueryClient } from "@tanstack/react-query";
import { groupEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";

async function deleteGroup(tournamentId: string, id: string): Promise<void> {
  const response = await fetch(groupEndpoints.delete(tournamentId, id), {
    method: "DELETE",
    headers: getAuthHeaders(),
  });

  return handleResponse<void>(response);
}

export const useDeleteGroup = (tournamentId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteGroup(tournamentId, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.getGroups(tournamentId) });
    },
  });
};
