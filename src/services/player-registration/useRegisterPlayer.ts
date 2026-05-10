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

export const useRegisterPlayer = (tournamentId: string, playerId: string) => {
  return useMutation({
    mutationFn: (data: RegisterPlayerRequest) => registerPlayer(tournamentId, playerId, data),
  });
};
