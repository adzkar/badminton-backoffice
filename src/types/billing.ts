export interface OutstandingItem {
  type: string;
  description: string;
  amount: number;
}

export interface PlayerOutstanding {
  player_id: string;
  player_name: string;
  items: OutstandingItem[];
  total_outstanding: number;
}

export interface PlayerReceipt {
  id: string;
  transaction_type: string;
  payment_method: string;
  amount: number;
  notes: string | null;
  transacted_at: string;
}

export interface PlayerBillingSummary {
  player_id: string;
  player_name: string;
  total_registration_fee: number;
  total_shuttle_deposit: number;
  total_shuttle_usage: number;
  total_paid: number;
  outstanding_balance: number;
}

export interface CommunityOutstandingPlayer {
  player_id: string;
  player_name: string;
  items: OutstandingItem[];
  total_outstanding: number;
}

export interface CommunityOutstanding {
  community_id: string;
  community_name: string;
  players: CommunityOutstandingPlayer[];
  total_community_outstanding: number;
}

export interface CommunityReceiptPlayer {
  player_id: string;
  player_name: string;
  receipts: PlayerReceipt[];
  total_paid: number;
}

export interface CommunityReceipts {
  community_id: string;
  community_name: string;
  players: CommunityReceiptPlayer[];
  total_community_paid: number;
}

export interface CommunityBillingSummary {
  community_id: string;
  community_name: string;
  total_players: number;
  total_registration_fees: number;
  total_shuttle_deposits: number;
  total_shuttle_usage: number;
  total_paid: number;
  outstanding_balance: number;
}
