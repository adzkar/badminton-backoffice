import { useMutation } from "@tanstack/react-query";
import { transactionEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";

async function deleteTransaction(tournamentId: string, id: string): Promise<void> {
  const response = await fetch(transactionEndpoints.delete(tournamentId, id), {
    method: "DELETE",
    headers: getAuthHeaders(),
  });

  return handleResponse<void>(response);
}

export const useDeleteTransaction = (tournamentId: string) => {
  return useMutation({
    mutationFn: (id: string) => deleteTransaction(tournamentId, id),
  });
};
