import { useMutation, useQueryClient } from "@tanstack/react-query";
import { tournamentEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { Tournament, UpdateTournamentRequest } from "@/types/tournaments";

async function updateTournament(id: string, data: UpdateTournamentRequest): Promise<Tournament> {
  const response = await fetch(tournamentEndpoints.update(id), {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  return handleResponse<Tournament>(response);
}

export const useUpdateTournament = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateTournamentRequest }) =>
      updateTournament(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["tournaments", "list"] });
      queryClient.invalidateQueries({ queryKey: ["tournaments", "detail", variables.id] });
    },
  });
};
