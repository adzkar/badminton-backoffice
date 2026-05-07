import { useMutation, useQueryClient } from "@tanstack/react-query";
import { playerEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { Player, CreatePlayerRequest } from "@/types/players";

async function createPlayer(tournamentId: string, data: CreatePlayerRequest): Promise<Player> {
  const response = await fetch(playerEndpoints.create(tournamentId), {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  return handleResponse<Player>(response);
}

export const useCreatePlayer = (tournamentId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreatePlayerRequest) => createPlayer(tournamentId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.getPlayers(tournamentId) });
    },
  });
};
