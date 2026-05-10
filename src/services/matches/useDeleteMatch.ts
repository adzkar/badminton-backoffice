import { useMutation } from "@tanstack/react-query";
import { matchEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { DetailResponse } from "@/types/common";

async function deleteMatch(
  tournamentId: string,
  id: string,
): Promise<DetailResponse<{ message: string }>> {
  const response = await fetch(matchEndpoints.getById(tournamentId, id), {
    method: "DELETE",
    headers: getAuthHeaders(),
  });

  return handleResponse<DetailResponse<{ message: string }>>(response);
}

export const useDeleteMatch = (tournamentId: string, id: string) => {
  return useMutation({
    mutationFn: () => deleteMatch(tournamentId, id),
  });
};
