import { useMutation } from "@tanstack/react-query";
import { userEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { User, UpdateUserRequest } from "@/types/users";
import type { DetailResponse } from "@/types/common";

async function updateUser(id: string, data: UpdateUserRequest): Promise<DetailResponse<User>> {
  const response = await fetch(userEndpoints.update(id), {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  return handleResponse<DetailResponse<User>>(response);
}

export const useUpdateUser = () => {
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateUserRequest }) => updateUser(id, data),
  });
};
