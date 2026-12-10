import { useMutation } from "@tanstack/react-query";
import { playerRegistrationEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";

async function unregisterPlayer(tournamentId: string, playerId: string): Promise<void> {
  const response = await fetch(playerRegistrationEndpoints.unregister(tournamentId, playerId), {
    method: "DELETE",
    headers: getAuthHeaders(),
  });

  return handleResponse<void>(response);
}

/**
 * Unregister player.
 *
 * `DELETE /tournaments/{tournamentId}/player-registrations/{playerId}/register` (`playerRegistrationEndpoints.unregister`).
 * Mutation hook: the caller invalidates related queries and shows feedback in `onSuccess`/`onError`
 * (see `docs/map/services.md`).
 */
export const useUnregisterPlayer = (tournamentId: string) => {
  return useMutation({
    mutationFn: (playerId: string) => unregisterPlayer(tournamentId, playerId),
  });
};
