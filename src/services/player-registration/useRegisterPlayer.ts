import { useMutation } from "@tanstack/react-query";
import { playerRegistrationEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { Registration, RegisterPlayerRequest } from "@/types/player-registration";
import type { DetailResponse } from "@/types/common";

async function registerPlayer(
  tournamentId: string,
  playerId: string,
  data: RegisterPlayerRequest,
): Promise<DetailResponse<Registration>> {
  const response = await fetch(playerRegistrationEndpoints.register(tournamentId, playerId), {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  return handleResponse<DetailResponse<Registration>>(response);
}

/**
 * Register player.
 *
 * `POST /tournaments/{tournamentId}/player-registrations/{playerId}/register` (`playerRegistrationEndpoints.register`).
 * Mutation hook: the caller invalidates related queries and shows feedback in `onSuccess`/`onError`
 * (see `docs/map/services.md`).
 */
export const useRegisterPlayer = (tournamentId: string, playerId: string) => {
  return useMutation({
    mutationFn: (data: RegisterPlayerRequest) => registerPlayer(tournamentId, playerId, data),
  });
};
