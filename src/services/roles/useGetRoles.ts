import { useQuery } from "@tanstack/react-query";
import { roleEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { Role, ListRolesQuery } from "@/types/roles";
import type { ListResponse } from "@/types/common";

async function getRoles(query?: ListRolesQuery): Promise<ListResponse<Role>> {
  const params = new URLSearchParams();
  if (query?.page) params.set("page", String(query.page));
  if (query?.page_size) params.set("page_size", String(query.page_size));
  if (query?.search) params.set("search", query.search);

  const url = `${roleEndpoints.list()}?${params.toString()}`;

  const response = await fetch(url, {
    headers: getAuthHeaders(),
  });

  return handleResponse<ListResponse<Role>>(response);
}

/**
 * Get roles.
 *
 * `GET /roles` (`roleEndpoints.list`).
 * Query hook.
 */
export const useGetRoles = (query?: ListRolesQuery) => {
  return useQuery({
    queryKey: queryKeys.getRoles(query),
    queryFn: () => getRoles(query),
  });
};
