import { useMutation } from "@tanstack/react-query";
import { playerPairEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { PlayerPair, CreatePlayerPairRequest } from "@/types/player-pairs";
import type { DetailResponse } from "@/types/common";

async function createPlayerPair(
  tournamentId: string,
  data: CreatePlayerPairRequest,
): Promise<DetailResponse<PlayerPair>> {
  const response = await fetch(playerPairEndpoints.create(tournamentId), {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  return handleResponse<DetailResponse<PlayerPair>>(response);
}

export const useCreatePlayerPair = (tournamentId: string) => {
  return useMutation({
    mutationFn: (data: CreatePlayerPairRequest) => createPlayerPair(tournamentId, data),
  });
};
