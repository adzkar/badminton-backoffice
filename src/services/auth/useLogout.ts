import { useMutation, useQueryClient } from "@tanstack/react-query";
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

export const useLogout = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: logout,
    onSuccess: () => {
      queryClient.clear();
    },
  });
};
