import { useMutation, useQueryClient } from "@tanstack/react-query";
import { playerRegistrationEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";

async function unregisterPlayer(tournamentId: string, playerId: string): Promise<void> {
  const response = await fetch(playerRegistrationEndpoints.unregister(tournamentId, playerId), {
    method: "DELETE",
    headers: getAuthHeaders(),
  });

  return handleResponse<void>(response);
}

export const useUnregisterPlayer = (tournamentId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (playerId: string) => unregisterPlayer(tournamentId, playerId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.getTournamentPlayers(tournamentId),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.getRegistrationSummary(tournamentId),
      });
    },
  });
};
