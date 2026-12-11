import { useMutation } from "@tanstack/react-query";
import { playerEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { Player } from "@/types/players";
import type { DetailResponse } from "@/types/common";

async function restorePlayer(tournamentId: string, id: string): Promise<DetailResponse<Player>> {
  const response = await fetch(playerEndpoints.restore(tournamentId, id), {
    method: "POST",
    headers: getAuthHeaders(),
  });

  return handleResponse<DetailResponse<Player>>(response);
}

/**
 * Restore player.
 *
 * `POST /tournaments/{tournamentId}/players/{id}/restore` (`playerEndpoints.restore`).
 * Mutation hook: the caller invalidates related queries and shows feedback in `onSuccess`/`onError`
 * (see `docs/map/services.md`).
 */
export const useRestorePlayer = (tournamentId: string) => {
  return useMutation({
    mutationFn: (id: string) => restorePlayer(tournamentId, id),
  });
};
