import { useMutation, useQueryClient } from "@tanstack/react-query";
import { roundEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";

async function deleteRound(phaseId: string, id: string): Promise<void> {
  const response = await fetch(roundEndpoints.delete(phaseId, id), {
    method: "DELETE",
    headers: getAuthHeaders(),
  });

  return handleResponse<void>(response);
}

export const useDeleteRound = (phaseId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteRound(phaseId, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.getRounds(phaseId) });
    },
  });
};
