import { useMutation, useQueryClient } from "@tanstack/react-query";
import { playerPairEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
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
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdatePlayerPairRequest }) =>
      updatePlayerPair(tournamentId, id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.getPlayerPairs(tournamentId) });
      queryClient.invalidateQueries({
        queryKey: queryKeys.getPlayerPair(tournamentId, variables.id),
      });
    },
  });
};
