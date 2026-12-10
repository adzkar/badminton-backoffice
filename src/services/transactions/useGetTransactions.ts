import { useQuery } from "@tanstack/react-query";
import { transactionEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { Transaction, ListTransactionsQuery } from "@/types/transactions";
import type { ListResponse } from "@/types/common";

async function getTransactions(
  tournamentId: string,
  query?: ListTransactionsQuery,
): Promise<ListResponse<Transaction>> {
  const params = new URLSearchParams();
  if (query?.page) params.set("page", String(query.page));
  if (query?.page_size) params.set("page_size", String(query.page_size));
  if (query?.search) params.set("search", query.search);
  if (query?.include_deleted) params.set("include_deleted", String(query.include_deleted));
  if (query?.player_id) params.set("player_id", query.player_id);
  if (query?.transaction_type) params.set("transaction_type", String(query.transaction_type));

  const url = `${transactionEndpoints.list(tournamentId)}?${params.toString()}`;

  const response = await fetch(url, {
    headers: getAuthHeaders(),
  });

  return handleResponse<ListResponse<Transaction>>(response);
}

/**
 * Get transactions.
 *
 * `GET /tournaments/{tournamentId}/transactions` (`transactionEndpoints.list`).
 * Query hook; it stays disabled until its id arguments are set.
 */
export const useGetTransactions = (tournamentId: string, query?: ListTransactionsQuery) => {
  return useQuery({
    queryKey: queryKeys.getTransactions(tournamentId, query),
    queryFn: () => getTransactions(tournamentId, query),
    enabled: !!tournamentId,
  });
};
