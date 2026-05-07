import { useMutation, useQueryClient } from "@tanstack/react-query";
import { courtEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { Court, UpdateCourtRequest } from "@/types/courts";

async function updateCourt(
  tournamentId: string,
  id: string,
  data: UpdateCourtRequest,
): Promise<Court> {
  const response = await fetch(courtEndpoints.update(tournamentId, id), {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  return handleResponse<Court>(response);
}

export const useUpdateCourt = (tournamentId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateCourtRequest }) =>
      updateCourt(tournamentId, id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.getCourts(tournamentId) });
      queryClient.invalidateQueries({
        queryKey: queryKeys.getCourt(tournamentId, variables.id),
      });
    },
  });
};
