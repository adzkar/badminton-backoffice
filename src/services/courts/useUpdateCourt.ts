import { useMutation } from "@tanstack/react-query";
import { courtEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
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
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateCourtRequest }) =>
      updateCourt(tournamentId, id, data),
  });
};
