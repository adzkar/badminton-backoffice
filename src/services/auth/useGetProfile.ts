import { queryOptions, useQuery } from "@tanstack/react-query";
import { authEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { storage, StorageKey } from "@/utils/storage";
import type { User } from "@/types/auth";
import type { DetailResponse } from "@/types/common";
import { queryKeys } from "./queryKeys";

async function getProfile(): Promise<DetailResponse<User>> {
  const response = await fetch(authEndpoints.profile(), {
    headers: getAuthHeaders(),
  });

  return handleResponse<DetailResponse<User>>(response);
}

/**
 * Shared options for the profile query. Route guards pass them to `fetchQuery`
 * so they reuse the same cache entry as `useGetProfile` while revalidating stale data.
 */
export const profileQueryOptions = queryOptions({
  queryKey: queryKeys.getProfile(),
  queryFn: getProfile,
  retry: false,
  staleTime: 5 * 60 * 1000,
});

/**
 * Get profile.
 *
 * `GET /auth/profile` (`authEndpoints.profile`).
 * Query hook; it stays disabled until its id arguments are set.
 */
export const useGetProfile = () => {
  const token = storage.get(StorageKey.AuthToken);

  return useQuery({
    ...profileQueryOptions,
    enabled: !!token,
  });
};
