import { useMutation } from "@tanstack/react-query";
import { courtEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";

async function deleteCourt(tournamentId: string, id: string): Promise<void> {
  const response = await fetch(courtEndpoints.delete(tournamentId, id), {
    method: "DELETE",
    headers: getAuthHeaders(),
  });

  return handleResponse<void>(response);
}

export const useDeleteCourt = (tournamentId: string) => {
  return useMutation({
    mutationFn: (id: string) => deleteCourt(tournamentId, id),
  });
};
