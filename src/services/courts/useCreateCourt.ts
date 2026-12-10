import { useMutation } from "@tanstack/react-query";
import { courtEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { Court, CreateCourtRequest } from "@/types/courts";
import type { DetailResponse } from "@/types/common";

async function createCourt(
  tournamentId: string,
  data: CreateCourtRequest,
): Promise<DetailResponse<Court>> {
  const response = await fetch(courtEndpoints.create(tournamentId), {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  return handleResponse<DetailResponse<Court>>(response);
}

/**
 * Create court.
 *
 * `POST /tournaments/{tournamentId}/courts` (`courtEndpoints.create`).
 * Mutation hook: the caller invalidates related queries and shows feedback in `onSuccess`/`onError`
 * (see `docs/map/services.md`).
 */
export const useCreateCourt = (tournamentId: string) => {
  return useMutation({
    mutationFn: (data: CreateCourtRequest) => createCourt(tournamentId, data),
  });
};
