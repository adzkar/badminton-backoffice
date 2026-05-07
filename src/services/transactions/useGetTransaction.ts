import { useQuery } from "@tanstack/react-query";
import { transactionEndpoints } from "@/services/endpoints";
import { getAuthHeaders, handleResponse } from "../utils";
import { queryKeys } from "./queryKeys";
import type { Transaction } from "@/types/transactions";

async function getTransaction(tournamentId: string, id: string): Promise<Transaction> {
  const response = await fetch(transactionEndpoints.getById(tournamentId, id), {
    headers: getAuthHeaders(),
  });

  return handleResponse<Transaction>(response);
}

export const useGetTransaction = (tournamentId: string, id: string) => {
  return useQuery({
    queryKey: queryKeys.getTransaction(tournamentId, id),
    queryFn: () => getTransaction(tournamentId, id),
    enabled: !!tournamentId && !!id,
  });
};
