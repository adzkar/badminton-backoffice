import { useMutation } from "@tanstack/react-query";
import { playerEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { Player, CreatePlayerRequest } from "@/types/players";

async function createPlayer(tournamentId: string, data: CreatePlayerRequest): Promise<Player> {
  const response = await fetch(playerEndpoints.create(tournamentId), {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  return handleResponse<Player>(response);
}

/**
 * Create player.
 *
 * `POST /tournaments/{tournamentId}/players` (`playerEndpoints.create`).
 * Mutation hook: the caller invalidates related queries and shows feedback in `onSuccess`/`onError`
 * (see `docs/map/services.md`).
 */
export const useCreatePlayer = (tournamentId: string) => {
  return useMutation({
    mutationFn: (data: CreatePlayerRequest) => createPlayer(tournamentId, data),
  });
};
