import { useMutation } from "@tanstack/react-query";
import { playerPairEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";

async function deletePlayerPair(tournamentId: string, id: string): Promise<void> {
  const response = await fetch(playerPairEndpoints.delete(tournamentId, id), {
    method: "DELETE",
    headers: getAuthHeaders(),
  });

  return handleResponse<void>(response);
}

export const useDeletePlayerPair = (tournamentId: string) => {
  return useMutation({
    mutationFn: (id: string) => deletePlayerPair(tournamentId, id),
  });
};
