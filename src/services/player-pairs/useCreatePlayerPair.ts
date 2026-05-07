import { useMutation, useQueryClient } from "@tanstack/react-query";
import { playerPairEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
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
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreatePlayerPairRequest) => createPlayerPair(tournamentId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.getPlayerPairs(tournamentId) });
    },
  });
};
