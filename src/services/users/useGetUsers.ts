import { useQuery } from "@tanstack/react-query";
import { userEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { User, ListUsersQuery } from "@/types/users";
import type { ListResponse } from "@/types/common";

async function getUsers(query?: ListUsersQuery): Promise<ListResponse<User>> {
  const params = new URLSearchParams();
  if (query?.page) params.set("page", String(query.page));
  if (query?.page_size) params.set("page_size", String(query.page_size));
  if (query?.search) params.set("search", query.search);
  if (query?.include_deleted) params.set("include_deleted", String(query.include_deleted));

  const url = `${userEndpoints.list()}?${params.toString()}`;

  const response = await fetch(url, {
    headers: getAuthHeaders(),
  });

  return handleResponse<ListResponse<User>>(response);
}

/**
 * Get users.
 *
 * `GET /users` (`userEndpoints.list`).
 * Query hook.
 */
export const useGetUsers = (query?: ListUsersQuery) => {
  return useQuery({
    queryKey: queryKeys.getUsers(query),
    queryFn: () => getUsers(query),
  });
};
