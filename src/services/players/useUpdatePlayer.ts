import { useMutation } from "@tanstack/react-query";
import { playerEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { Player, UpdatePlayerRequest } from "@/types/players";
import type { DetailResponse } from "@/types/common";

async function updatePlayer(
  tournamentId: string,
  id: string,
  data: UpdatePlayerRequest,
): Promise<DetailResponse<Player>> {
  const response = await fetch(playerEndpoints.update(tournamentId, id), {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  return handleResponse<DetailResponse<Player>>(response);
}

/**
 * Update player.
 *
 * `PUT /tournaments/{tournamentId}/players/{id}` (`playerEndpoints.update`).
 * Mutation hook: the caller invalidates related queries and shows feedback in `onSuccess`/`onError`
 * (see `docs/map/services.md`).
 */
export const useUpdatePlayer = (tournamentId: string) => {
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdatePlayerRequest }) =>
      updatePlayer(tournamentId, id, data),
  });
};
