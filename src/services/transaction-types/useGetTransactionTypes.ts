import { useQuery } from "@tanstack/react-query";
import { transactionTypeEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { TransactionType, ListTransactionTypesQuery } from "@/types/transaction-types";
import type { ListResponse } from "@/types/common";

async function getTransactionTypes(
  query?: ListTransactionTypesQuery,
): Promise<ListResponse<TransactionType>> {
  const params = new URLSearchParams();
  if (query?.page) params.set("page", String(query.page));
  if (query?.page_size) params.set("page_size", String(query.page_size));
  if (query?.search) params.set("search", query.search);

  const url = `${transactionTypeEndpoints.list()}?${params.toString()}`;

  const response = await fetch(url, {
    headers: getAuthHeaders(),
  });

  return handleResponse<ListResponse<TransactionType>>(response);
}

/**
 * Get transaction types.
 *
 * `GET /transaction-types` (`transactionTypeEndpoints.list`).
 * Query hook.
 */
export const useGetTransactionTypes = (query?: ListTransactionTypesQuery) => {
  return useQuery({
    queryKey: queryKeys.getTransactionTypes(query),
    queryFn: () => getTransactionTypes(query),
  });
};
