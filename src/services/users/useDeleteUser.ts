import { useMutation } from "@tanstack/react-query";
import { userEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";

async function deleteUser(id: string): Promise<void> {
  const response = await fetch(userEndpoints.delete(id), {
    method: "DELETE",
    headers: getAuthHeaders(),
  });

  return handleResponse<void>(response);
}

/**
 * Delete user.
 *
 * `DELETE /users/{id}` (`userEndpoints.delete`).
 * Mutation hook: the caller invalidates related queries and shows feedback in `onSuccess`/`onError`
 * (see `docs/map/services.md`).
 */
export const useDeleteUser = () => {
  return useMutation({
    mutationFn: deleteUser,
  });
};
