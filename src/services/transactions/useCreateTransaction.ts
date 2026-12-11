import { useMutation } from "@tanstack/react-query";
import { transactionEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { Transaction, CreateTransactionRequest } from "@/types/transactions";
import type { DetailResponse } from "@/types/common";

async function createTransaction(
  tournamentId: string,
  data: CreateTransactionRequest,
): Promise<DetailResponse<Transaction>> {
  const response = await fetch(transactionEndpoints.create(tournamentId), {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  return handleResponse<DetailResponse<Transaction>>(response);
}

/**
 * Create transaction.
 *
 * `POST /tournaments/{tournamentId}/transactions` (`transactionEndpoints.create`).
 * Mutation hook: the caller invalidates related queries and shows feedback in `onSuccess`/`onError`
 * (see `docs/map/services.md`).
 */
export const useCreateTransaction = (tournamentId: string) => {
  return useMutation({
    mutationFn: (data: CreateTransactionRequest) => createTransaction(tournamentId, data),
  });
};
