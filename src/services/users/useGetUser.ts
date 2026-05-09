import { useQuery } from "@tanstack/react-query";
import { userEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { User } from "@/types/users";
import type { DetailResponse } from "@/types/common";

async function getUser(id: string): Promise<DetailResponse<User>> {
  const response = await fetch(userEndpoints.getById(id), {
    headers: getAuthHeaders(),
  });

  return handleResponse<DetailResponse<User>>(response);
}

export const useGetUser = (id: string) => {
  return useQuery({
    queryKey: queryKeys.getUser(id),
    queryFn: () => getUser(id),
    enabled: !!id,
  });
};
