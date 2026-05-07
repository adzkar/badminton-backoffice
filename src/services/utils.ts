import { storage, StorageKey } from "@/utils/storage";
import { ApiError, parseErrorMessage } from "./errorHandler";

export async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const message = await parseErrorMessage(response);
    throw new ApiError(message, response.status);
  }
  return response.json();
}

export function getAuthHeaders(): Record<string, string> {
  const token = storage.get(StorageKey.AuthToken);
  return {
    "Content-Type": "application/json",
    ...(token && { Authorization: `Bearer ${token}` }),
  };
}
