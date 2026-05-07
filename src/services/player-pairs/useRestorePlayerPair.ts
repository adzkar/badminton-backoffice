import { useMutation } from "@tanstack/react-query";
import { playerPairEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { PlayerPair } from "@/types/player-pairs";

async function restorePlayerPair(tournamentId: string, id: string): Promise<PlayerPair> {
  const response = await fetch(playerPairEndpoints.restore(tournamentId, id), {
    method: "POST",
    headers: getAuthHeaders(),
  });

  return handleResponse<PlayerPair>(response);
}

export const useRestorePlayerPair = (tournamentId: string) => {
  return useMutation({
    mutationFn: (id: string) => restorePlayerPair(tournamentId, id),
  });
};
