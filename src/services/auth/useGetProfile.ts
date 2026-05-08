import { useQuery } from "@tanstack/react-query";
import { authEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { storage, StorageKey } from "@/utils/storage";
import type { AuthResponse } from "@/types/auth";
import { queryKeys } from "./queryKeys";

async function getProfile(): Promise<AuthResponse["user"]> {
  const response = await fetch(authEndpoints.profile(), {
    headers: getAuthHeaders(),
  });

  return handleResponse<AuthResponse["user"]>(response);
}

export const useGetProfile = () => {
  const token = storage.get(StorageKey.AuthToken);

  return useQuery({
    queryKey: queryKeys.getProfile(),
    queryFn: getProfile,
    retry: false,
    staleTime: 5 * 60 * 1000,
    enabled: !!token,
  });
};
