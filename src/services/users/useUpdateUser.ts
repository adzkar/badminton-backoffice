import { useMutation, useQueryClient } from "@tanstack/react-query";
import { userEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { User, UpdateUserRequest } from "@/types/users";

async function updateUser(id: string, data: UpdateUserRequest): Promise<User> {
  const response = await fetch(userEndpoints.update(id), {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  return handleResponse<User>(response);
}

export const useUpdateUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateUserRequest }) => updateUser(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.getUsers() });
      queryClient.invalidateQueries({
        queryKey: queryKeys.getUser(variables.id),
      });
    },
  });
};
