import { useMutation } from "@tanstack/react-query";
import { playerPairEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { PlayerPair } from "@/types/player-pairs";
import type { DetailResponse } from "@/types/common";

async function restorePlayerPair(
  tournamentId: string,
  id: string,
): Promise<DetailResponse<PlayerPair>> {
  const response = await fetch(playerPairEndpoints.restore(tournamentId, id), {
    method: "POST",
    headers: getAuthHeaders(),
  });

  return handleResponse<DetailResponse<PlayerPair>>(response);
}

/**
 * Restore player pair.
 *
 * `POST /tournaments/{tournamentId}/player-pairs/{id}/restore` (`playerPairEndpoints.restore`).
 * Mutation hook: the caller invalidates related queries and shows feedback in `onSuccess`/`onError`
 * (see `docs/map/services.md`).
 */
export const useRestorePlayerPair = (tournamentId: string) => {
  return useMutation({
    mutationFn: (id: string) => restorePlayerPair(tournamentId, id),
  });
};
