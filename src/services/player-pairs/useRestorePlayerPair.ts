import { useMutation, useQueryClient } from "@tanstack/react-query";
import { playerPairEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { PlayerPair } from "@/types/player-pairs";

async function restorePlayerPair(tournamentId: string, id: string): Promise<PlayerPair> {
  const response = await fetch(playerPairEndpoints.restore(tournamentId, id), {
    method: "POST",
    headers: getAuthHeaders(),
  });

  return handleResponse<PlayerPair>(response);
}

export const useRestorePlayerPair = (tournamentId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => restorePlayerPair(tournamentId, id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.getPlayerPairs(tournamentId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.getPlayerPair(tournamentId, id) });
    },
  });
};
