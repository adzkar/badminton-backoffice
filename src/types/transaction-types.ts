export interface TransactionType {
  id: number;
  name: string;
}

export interface ListTransactionTypesQuery {
  page?: number;
  page_size?: number;
  search?: string;
}
