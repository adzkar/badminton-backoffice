import { useMutation, useQueryClient } from "@tanstack/react-query";
import { userEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { User } from "@/types/users";

async function restoreUser(id: string): Promise<User> {
  const response = await fetch(userEndpoints.restore(id), {
    method: "POST",
    headers: getAuthHeaders(),
  });

  return handleResponse<User>(response);
}

export const useRestoreUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: restoreUser,
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.getUsers() });
      queryClient.invalidateQueries({ queryKey: queryKeys.getUser(id) });
    },
  });
};
