import { useQuery } from "@tanstack/react-query";
import { playerEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { Player } from "@/types/players";
import { DetailResponse } from "@/types/common";

async function getPlayer(tournamentId: string, id: string): Promise<DetailResponse<Player>> {
  const response = await fetch(playerEndpoints.getById(tournamentId, id), {
    headers: getAuthHeaders(),
  });

  return handleResponse<DetailResponse<Player>>(response);
}

export const useGetPlayer = (tournamentId: string, id: string) => {
  return useQuery({
    queryKey: queryKeys.getPlayer(tournamentId, id),
    queryFn: () => getPlayer(tournamentId, id),
    enabled: !!tournamentId && !!id,
  });
};
