import { useMutation } from "@tanstack/react-query";
import { playerPairEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { PlayerPair, CreatePlayerPairRequest } from "@/types/player-pairs";

async function createPlayerPair(
  tournamentId: string,
  data: CreatePlayerPairRequest,
): Promise<PlayerPair> {
  const response = await fetch(playerPairEndpoints.create(tournamentId), {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  return handleResponse<PlayerPair>(response);
}

export const useCreatePlayerPair = (tournamentId: string) => {
  return useMutation({
    mutationFn: (data: CreatePlayerPairRequest) => createPlayerPair(tournamentId, data),
  });
};
