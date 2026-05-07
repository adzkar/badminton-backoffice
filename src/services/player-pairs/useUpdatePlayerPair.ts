import { useMutation } from "@tanstack/react-query";
import { playerPairEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { PlayerPair, UpdatePlayerPairRequest } from "@/types/player-pairs";

async function updatePlayerPair(
  tournamentId: string,
  id: string,
  data: UpdatePlayerPairRequest,
): Promise<PlayerPair> {
  const response = await fetch(playerPairEndpoints.update(tournamentId, id), {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  return handleResponse<PlayerPair>(response);
}

export const useUpdatePlayerPair = (tournamentId: string) => {
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdatePlayerPairRequest }) =>
      updatePlayerPair(tournamentId, id, data),
  });
};
