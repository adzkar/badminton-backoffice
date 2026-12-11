import { useMutation } from "@tanstack/react-query";
import { storage, StorageKey } from "@/utils/storage";
import { authEndpoints } from "@/services/endpoints";
import { handleResponse } from "../utils";
import type { AuthResponse, LoginCredentials } from "@/types/auth";
import type { DetailResponse } from "@/types/common";

async function login(credentials: LoginCredentials): Promise<DetailResponse<AuthResponse>> {
  const response = await fetch(authEndpoints.login(), {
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
 * Login.
 *
 * Side effect: on success it stores the token, user id/name/email and roles in cookies
 * (`src/utils/storage.ts`). Failed logins surface as an `ApiError`.
 *
 * `POST /auth/login` (`authEndpoints.login`).
 * `meta: { silent: true }`: the global mutation error alert is skipped because `LoginPage` shows
 * `loginError` inline.
 * Mutation hook: the caller invalidates related queries and shows feedback in `onSuccess`/`onError`
 * (see `docs/map/services.md`).
 */
export const useLogin = () => {
  return useMutation({
    mutationFn: login,
    meta: { silent: true },
  });
};
