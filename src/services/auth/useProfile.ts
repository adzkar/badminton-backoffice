import { useQuery } from "@tanstack/react-query";
import { storage, StorageKey } from "@/utils/storage";
import { ApiError, parseErrorMessage } from "../errorHandler";
import { authEndpoints } from "@/services/endpoints";
import type { AuthResponse } from "@/types/auth";

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const message = await parseErrorMessage(response);
    throw new ApiError(message, response.status);
  }
  return response.json();
}

async function getProfile(): Promise<AuthResponse["user"]> {
  const token = storage.get(StorageKey.AuthToken);

  const response = await fetch(authEndpoints.profile(), {
    headers: {
      Authorization: `Bearer ${token || ""}`,
    },
  });

  return handleResponse<AuthResponse["user"]>(response);
}

export const useProfile = () => {
  return useQuery({
    queryKey: ["auth", "profile"],
    queryFn: getProfile,
    retry: false,
    staleTime: 5 * 60 * 1000,
  });
};
