import { useMutation } from "@tanstack/react-query";
import { playerPairEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { PlayerPair, UpdatePlayerPairRequest } from "@/types/player-pairs";
import type { DetailResponse } from "@/types/common";

async function updatePlayerPair(
  tournamentId: string,
  id: string,
  data: UpdatePlayerPairRequest,
): Promise<DetailResponse<PlayerPair>> {
  const response = await fetch(playerPairEndpoints.update(tournamentId, id), {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  return handleResponse<DetailResponse<PlayerPair>>(response);
}

/**
 * Update player pair.
 *
 * `PUT /tournaments/{tournamentId}/player-pairs/{id}` (`playerPairEndpoints.update`).
 * Mutation hook: the caller invalidates related queries and shows feedback in `onSuccess`/`onError`
 * (see `docs/map/services.md`).
 */
export const useUpdatePlayerPair = (tournamentId: string) => {
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdatePlayerPairRequest }) =>
      updatePlayerPair(tournamentId, id, data),
  });
};
