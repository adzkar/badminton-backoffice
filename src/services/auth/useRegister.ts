import { useMutation } from "@tanstack/react-query";
import { storage, StorageKey } from "@/utils/storage";
import { authEndpoints } from "@/services/endpoints";
import { handleResponse } from "../utils";
import type { AuthResponse, RegisterCredentials } from "@/types/auth";
import type { DetailResponse } from "@/types/common";

async function register(credentials: RegisterCredentials): Promise<DetailResponse<AuthResponse>> {
  const response = await fetch(authEndpoints.register(), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(credentials),
  });

  const data = await handleResponse<DetailResponse<AuthResponse>>(response);

  storage.set(StorageKey.AuthToken, data.data.token);
  storage.set(StorageKey.UserId, data.data.user.id);
  storage.set(StorageKey.UserName, data.data.user.name);
  storage.set(StorageKey.UserEmail, data.data.user.email);
  storage.set(StorageKey.UserRoles, JSON.stringify(data.data.user.roles));

  return data;
}

/**
 * Register.
 *
 * @deprecated The API always answers `403` (self-registration is disabled); unused by any screen.
 *
 * `POST /auth/register` (`authEndpoints.register`).
 * Mutation hook: the caller invalidates related queries and shows feedback in `onSuccess`/`onError`
 * (see `docs/map/services.md`).
 */
export const useRegister = () => {
  return useMutation({
    mutationFn: register,
  });
};
