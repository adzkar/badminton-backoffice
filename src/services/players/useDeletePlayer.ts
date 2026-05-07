import { useMutation, useQueryClient } from "@tanstack/react-query";
import { playerEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";

async function deletePlayer(tournamentId: string, id: string): Promise<void> {
  const response = await fetch(playerEndpoints.delete(tournamentId, id), {
    method: "DELETE",
    headers: getAuthHeaders(),
  });

  return handleResponse<void>(response);
}

export const useDeletePlayer = (tournamentId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deletePlayer(tournamentId, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.getPlayers(tournamentId) });
    },
  });
};
