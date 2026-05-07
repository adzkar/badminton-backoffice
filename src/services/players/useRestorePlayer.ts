import { useMutation, useQueryClient } from "@tanstack/react-query";
import { playerEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { Player } from "@/types/players";

async function restorePlayer(tournamentId: string, id: string): Promise<Player> {
  const response = await fetch(playerEndpoints.restore(tournamentId, id), {
    method: "POST",
    headers: getAuthHeaders(),
  });

  return handleResponse<Player>(response);
}

export const useRestorePlayer = (tournamentId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => restorePlayer(tournamentId, id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.getPlayers(tournamentId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.getPlayer(tournamentId, id) });
    },
  });
};
