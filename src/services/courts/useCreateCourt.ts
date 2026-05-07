import { useMutation, useQueryClient } from "@tanstack/react-query";
import { courtEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { Court, CreateCourtRequest } from "@/types/courts";

async function createCourt(tournamentId: string, data: CreateCourtRequest): Promise<Court> {
  const response = await fetch(courtEndpoints.create(tournamentId), {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  return handleResponse<Court>(response);
}

export const useCreateCourt = (tournamentId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateCourtRequest) => createCourt(tournamentId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.getCourts(tournamentId) });
    },
  });
};
