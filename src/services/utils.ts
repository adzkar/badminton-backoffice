import { storage, StorageKey } from "@/utils/storage";
import type { ListResponse } from "@/types/common";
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

/** Largest `page_size` the API honours; larger values are silently clamped. */
export const MAX_PAGE_SIZE = 100;

/**
 * Fetch every page of a list endpoint and merge the items.
 *
 * Pages through `total`/`limit` from the response (not the requested size, since the API
 * clamps `page_size` to 100). Use via the `all: true` option of the `useGet*` list hooks.
 */
export async function fetchAllPages<T>(
  fetchPage: (page: number) => Promise<ListResponse<T>>,
): Promise<ListResponse<T>> {
  const first = await fetchPage(1);
  const items = [...first.data.items];
  let page = 1;
  while (items.length < first.data.total && page < 1000) {
    const next = await fetchPage(++page);
    if (next.data.items.length === 0) break;
    items.push(...next.data.items);
  }
  return { ...first, data: { ...first.data, items, page: 1 } };
}
