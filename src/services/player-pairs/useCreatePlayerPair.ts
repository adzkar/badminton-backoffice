import { useMutation } from "@tanstack/react-query";
import { playerPairEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { PlayerPair, CreatePlayerPairRequest } from "@/types/player-pairs";
import type { DetailResponse } from "@/types/common";

async function createPlayerPair(
  tournamentId: string,
  data: CreatePlayerPairRequest,
): Promise<DetailResponse<PlayerPair>> {
  const response = await fetch(playerPairEndpoints.create(tournamentId), {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  return handleResponse<DetailResponse<PlayerPair>>(response);
}

/**
 * Create player pair.
 *
 * `POST /tournaments/{tournamentId}/player-pairs` (`playerPairEndpoints.create`).
 * Mutation hook: the caller invalidates related queries and shows feedback in `onSuccess`/`onError`
 * (see `docs/map/services.md`).
 */
export const useCreatePlayerPair = (tournamentId: string) => {
  return useMutation({
    mutationFn: (data: CreatePlayerPairRequest) => createPlayerPair(tournamentId, data),
  });
};
