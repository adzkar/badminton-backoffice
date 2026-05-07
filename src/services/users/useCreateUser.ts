import { useMutation } from "@tanstack/react-query";
import { userEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { User, CreateUserRequest } from "@/types/users";

async function createUser(data: CreateUserRequest): Promise<User> {
  const response = await fetch(userEndpoints.create(), {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  return handleResponse<User>(response);
}

export const useCreateUser = () => {
  return useMutation({
    mutationFn: createUser,
  });
};
