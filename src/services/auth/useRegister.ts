import { useMutation, useQueryClient } from "@tanstack/react-query";
import { storage, StorageKey } from "@/utils/storage";
import { ApiError, parseErrorMessage } from "../errorHandler";
import { authEndpoints } from "@/services/endpoints";
import type { AuthResponse, RegisterCredentials } from "@/types/auth";

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const message = await parseErrorMessage(response);
    throw new ApiError(message, response.status);
  }
  return response.json();
}

async function register(credentials: RegisterCredentials): Promise<AuthResponse> {
  const response = await fetch(authEndpoints.register(), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(credentials),
  });

  const data = await handleResponse<AuthResponse>(response);

  storage.set(StorageKey.AuthToken, data.token);
  storage.set(StorageKey.UserId, data.user.id);
  storage.set(StorageKey.UserName, data.user.name);
  storage.set(StorageKey.UserEmail, data.user.email);
  storage.set(StorageKey.UserRoles, JSON.stringify(data.user.roles));

  return data;
}

export const useRegister = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: register,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["auth", "profile"] });
    },
  });
};
