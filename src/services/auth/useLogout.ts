import { useMutation } from "@tanstack/react-query";
import { storage, StorageKey } from "@/utils/storage";
import { authEndpoints } from "@/services/endpoints";

async function logout(): Promise<void> {
  const token = storage.get(StorageKey.AuthToken);

  try {
    await fetch(authEndpoints.logout(), {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token || ""}`,
      },
    });
  } finally {
    storage.clearAuth();
  }
}

/**
 * Logout.
 *
 * `POST /auth/logout` (`authEndpoints.logout`).
 * Mutation hook: the caller invalidates related queries and shows feedback in `onSuccess`/`onError`
 * (see `docs/map/services.md`).
 */
export const useLogout = () => {
  return useMutation({
    mutationFn: logout,
  });
};
