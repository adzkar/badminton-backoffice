import { useMutation } from "@tanstack/react-query";
import { transactionEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import type { Transaction, UpdateTransactionRequest } from "@/types/transactions";
import type { DetailResponse } from "@/types/common";

async function updateTransaction(
  tournamentId: string,
  id: string,
  data: UpdateTransactionRequest,
): Promise<DetailResponse<Transaction>> {
  const response = await fetch(transactionEndpoints.update(tournamentId, id), {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  return handleResponse<DetailResponse<Transaction>>(response);
}

export const useUpdateTransaction = (tournamentId: string) => {
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateTransactionRequest }) =>
      updateTransaction(tournamentId, id, data),
  });
};
