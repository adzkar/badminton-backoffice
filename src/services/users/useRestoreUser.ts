import { useMutation } from "@tanstack/react-query";
import { userEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { User } from "@/types/users";

async function restoreUser(id: string): Promise<User> {
  const response = await fetch(userEndpoints.restore(id), {
    method: "POST",
    headers: getAuthHeaders(),
  });

  return handleResponse<User>(response);
}

export const useRestoreUser = () => {
  return useMutation({
    mutationFn: restoreUser,
  });
};
