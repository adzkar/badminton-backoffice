export interface Transaction {
  id: string;
  tournament_id: string;
  player_id: string;
  player_name: string;
  community_name: string;
  transaction_type: number;
  transaction_type_name: string;
  payment_method: string;
  amount: number;
  running_balance: number;
  notes: string | null;
  transacted_at: string;
  created_by: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface CreateTransactionRequest {
  player_id: string;
  transaction_type: number;
  payment_method: string;
  amount: number;
  notes?: string;
  transacted_at: string;
}

export interface UpdateTransactionRequest {
  player_id?: string;
  transaction_type?: number;
  payment_method?: string;
  amount?: number;
  notes?: string;
  transacted_at?: string;
}

export interface ListTransactionsQuery {
  page?: number;
  page_size?: number;
  search?: string;
  include_deleted?: boolean;
  player_id?: string;
  transaction_type?: number;
}
