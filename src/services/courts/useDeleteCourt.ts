import { useMutation, useQueryClient } from "@tanstack/react-query";
import { courtEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";

async function deleteCourt(tournamentId: string, id: string): Promise<void> {
  const response = await fetch(courtEndpoints.delete(tournamentId, id), {
    method: "DELETE",
    headers: getAuthHeaders(),
  });

  return handleResponse<void>(response);
}

export const useDeleteCourt = (tournamentId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteCourt(tournamentId, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.getCourts(tournamentId) });
    },
  });
};
