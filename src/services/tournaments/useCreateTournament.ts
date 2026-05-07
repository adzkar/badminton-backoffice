import { useMutation, useQueryClient } from "@tanstack/react-query";
import { tournamentEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { Tournament, CreateTournamentRequest } from "@/types/tournaments";

async function createTournament(data: CreateTournamentRequest): Promise<Tournament> {
  const response = await fetch(tournamentEndpoints.create(), {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  return handleResponse<Tournament>(response);
}

export const useCreateTournament = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createTournament,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tournaments", "list"] });
    },
  });
};
