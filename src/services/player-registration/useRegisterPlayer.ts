import { useMutation } from "@tanstack/react-query";
import { playerRegistrationEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { Registration, RegisterPlayerRequest } from "@/types/player-registration";

async function registerPlayer(
  tournamentId: string,
  playerId: string,
  data: RegisterPlayerRequest,
): Promise<Registration> {
  const response = await fetch(playerRegistrationEndpoints.register(tournamentId, playerId), {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  return handleResponse<Registration>(response);
}

export const useRegisterPlayer = (tournamentId: string, playerId: string) => {
  return useMutation({
    mutationFn: (data: RegisterPlayerRequest) => registerPlayer(tournamentId, playerId, data),
  });
};
