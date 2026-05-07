import { useMutation, useQueryClient } from "@tanstack/react-query";
import { playerPairEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";

async function deletePlayerPair(tournamentId: string, id: string): Promise<void> {
  const response = await fetch(playerPairEndpoints.delete(tournamentId, id), {
    method: "DELETE",
    headers: getAuthHeaders(),
  });

  return handleResponse<void>(response);
}

export const useDeletePlayerPair = (tournamentId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deletePlayerPair(tournamentId, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.getPlayerPairs(tournamentId) });
    },
  });
};
