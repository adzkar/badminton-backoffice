import { useMutation } from "@tanstack/react-query";
import { courtEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { Court } from "@/types/courts";

async function restoreCourt(tournamentId: string, id: string): Promise<Court> {
  const response = await fetch(courtEndpoints.restore(tournamentId, id), {
    method: "POST",
    headers: getAuthHeaders(),
  });

  return handleResponse<Court>(response);
}

export const useRestoreCourt = (tournamentId: string) => {
  return useMutation({
    mutationFn: (id: string) => restoreCourt(tournamentId, id),
  });
};
