import { useMutation } from "@tanstack/react-query";
import { transactionEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { Transaction, CreateTransactionRequest } from "@/types/transactions";

async function createTransaction(
  tournamentId: string,
  data: CreateTransactionRequest,
): Promise<Transaction> {
  const response = await fetch(transactionEndpoints.create(tournamentId), {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  return handleResponse<Transaction>(response);
}

export const useCreateTransaction = (tournamentId: string) => {
  return useMutation({
    mutationFn: (data: CreateTransactionRequest) => createTransaction(tournamentId, data),
  });
};
