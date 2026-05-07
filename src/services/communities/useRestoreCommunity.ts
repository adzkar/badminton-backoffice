import { useMutation, useQueryClient } from "@tanstack/react-query";
import { communityEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { Community } from "@/types/communities";

async function restoreCommunity(tournamentId: string, id: string): Promise<Community> {
  const response = await fetch(communityEndpoints.restore(tournamentId, id), {
    method: "POST",
    headers: getAuthHeaders(),
  });

  return handleResponse<Community>(response);
}

export const useRestoreCommunity = (tournamentId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => restoreCommunity(tournamentId, id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.getCommunities(tournamentId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.getCommunity(tournamentId, id) });
    },
  });
};
