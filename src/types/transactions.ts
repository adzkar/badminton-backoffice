export type PaymentMethod = "cash" | "transfer";

export interface Transaction {
  id: string;
  tournament_id: string;
  player_id: string;
  player_name: string;
  community_name: string;
  transaction_type: number;
  transaction_type_name: string;
  payment_method: PaymentMethod;
  amount: number;
  running_balance: number | null;
  notes: string | null;
  transacted_at: string;
  created_by: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  /** Set when a prize payout wrote this row; the API rejects update, delete and restore with 409. */
  prize_rank_id: string | null;
}

export interface CreateTransactionRequest {
  player_id: string;
  transaction_type: number;
  payment_method: PaymentMethod;
  amount: number;
  notes?: string;
  transacted_at: string;
}

export interface UpdateTransactionRequest {
  player_id?: string;
  transaction_type?: number;
  payment_method?: PaymentMethod;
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
