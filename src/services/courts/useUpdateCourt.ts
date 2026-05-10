import { useMutation } from "@tanstack/react-query";
import { courtEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { Court, UpdateCourtRequest } from "@/types/courts";
import type { DetailResponse } from "@/types/common";

async function updateCourt(
  tournamentId: string,
  id: string,
  data: UpdateCourtRequest,
): Promise<DetailResponse<Court>> {
  const response = await fetch(courtEndpoints.update(tournamentId, id), {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  return handleResponse<DetailResponse<Court>>(response);
}

export const useUpdateCourt = (tournamentId: string) => {
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateCourtRequest }) =>
      updateCourt(tournamentId, id, data),
  });
};
