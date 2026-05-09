import { useMutation } from "@tanstack/react-query";
import { communityEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { Community } from "@/types/communities";
import type { DetailResponse } from "@/types/common";

async function restoreCommunity(
  tournamentId: string,
  id: string,
): Promise<DetailResponse<Community>> {
  const response = await fetch(communityEndpoints.restore(tournamentId, id), {
    method: "POST",
    headers: getAuthHeaders(),
  });

  return handleResponse<DetailResponse<Community>>(response);
}

export const useRestoreCommunity = (tournamentId: string) => {
  return useMutation({
    mutationFn: (id: string) => restoreCommunity(tournamentId, id),
  });
};
