import { useMutation } from "@tanstack/react-query";
import { communityEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { Community } from "@/types/communities";

async function restoreCommunity(tournamentId: string, id: string): Promise<Community> {
  const response = await fetch(communityEndpoints.restore(tournamentId, id), {
    method: "POST",
    headers: getAuthHeaders(),
  });

  return handleResponse<Community>(response);
}

export const useRestoreCommunity = (tournamentId: string) => {
  return useMutation({
    mutationFn: (id: string) => restoreCommunity(tournamentId, id),
  });
};
