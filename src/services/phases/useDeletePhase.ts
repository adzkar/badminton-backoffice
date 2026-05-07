import { useMutation, useQueryClient } from "@tanstack/react-query";
import { phaseEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";

async function deletePhase(tournamentId: string, id: string): Promise<void> {
  const response = await fetch(phaseEndpoints.delete(tournamentId, id), {
    method: "DELETE",
    headers: getAuthHeaders(),
  });

  return handleResponse<void>(response);
}

export const useDeletePhase = (tournamentId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deletePhase(tournamentId, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.getPhases(tournamentId) });
    },
  });
};
