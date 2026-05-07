import { useMutation } from "@tanstack/react-query";
import { playerEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { Player, UpdatePlayerRequest } from "@/types/players";

async function updatePlayer(
  tournamentId: string,
  id: string,
  data: UpdatePlayerRequest,
): Promise<Player> {
  const response = await fetch(playerEndpoints.update(tournamentId, id), {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  return handleResponse<Player>(response);
}

export const useUpdatePlayer = (tournamentId: string) => {
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdatePlayerRequest }) =>
      updatePlayer(tournamentId, id, data),
  });
};
