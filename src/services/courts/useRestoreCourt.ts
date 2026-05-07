import { useMutation, useQueryClient } from "@tanstack/react-query";
import { courtEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { Court } from "@/types/courts";

async function restoreCourt(tournamentId: string, id: string): Promise<Court> {
  const response = await fetch(courtEndpoints.restore(tournamentId, id), {
    method: "POST",
    headers: getAuthHeaders(),
  });

  return handleResponse<Court>(response);
}

export const useRestoreCourt = (tournamentId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => restoreCourt(tournamentId, id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.getCourts(tournamentId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.getCourt(tournamentId, id) });
    },
  });
};
