import { useMutation } from "@tanstack/react-query";
import { userEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { User } from "@/types/users";
import type { DetailResponse } from "@/types/common";

async function restoreUser(id: string): Promise<DetailResponse<User>> {
  const response = await fetch(userEndpoints.restore(id), {
    method: "POST",
    headers: getAuthHeaders(),
  });

  return handleResponse<DetailResponse<User>>(response);
}

/**
 * Restore user.
 *
 * `POST /users/{id}/restore` (`userEndpoints.restore`).
 * Mutation hook: the caller invalidates related queries and shows feedback in `onSuccess`/`onError`
 * (see `docs/map/services.md`).
 */
export const useRestoreUser = () => {
  return useMutation({
    mutationFn: restoreUser,
  });
};
