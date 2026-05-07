import { useMutation, useQueryClient } from "@tanstack/react-query";
import { tournamentEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { Tournament } from "@/types/tournaments";

async function restoreTournament(id: string): Promise<Tournament> {
  const response = await fetch(tournamentEndpoints.restore(id), {
    method: "POST",
    headers: getAuthHeaders(),
  });

  return handleResponse<Tournament>(response);
}

export const useRestoreTournament = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: restoreTournament,
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ["tournaments", "list"] });
      queryClient.invalidateQueries({ queryKey: ["tournaments", "detail", id] });
    },
  });
};
