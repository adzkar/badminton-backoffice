/**
 * Billing responses are bespoke wrappers: `{ data }` with no `message`
 * (unlike `DetailResponse`).
 */
export interface BillingResponse<T> {
  data: T;
}

export interface OutstandingItem {
  type: string;
  description: string;
  amount: number;
  due_date: string | null;
}

export interface PlayerOutstanding {
  player_id: string;
  player_name: string;
  community_id: string;
  community_name: string;
  outstanding_items: OutstandingItem[];
  total_outstanding: number;
  total_credit: number;
}

export interface ReceiptItem {
  transaction_id: string;
  type: string;
  amount: number;
  payment_method: string;
  paid_at: string;
  notes: string | null;
}

export interface PlayerReceipt {
  player_id: string;
  player_name: string;
  community_id: string;
  community_name: string;
  receipts: ReceiptItem[];
  total_paid: number;
  total_credit: number;
}

export interface RegistrationFee {
  required: number;
  paid: number;
  outstanding: number;
  credit: number;
  status: string;
}

export interface ShuttleCockUsage {
  deposit_required: number;
  deposit_paid: number;
  deposit_used: number;
  overflow_payment: number;
  remaining_deposit: number;
  credit: number;
  status: string;
  shuttles_used: number;
}

export interface OverallBalance {
  total_required: number;
  total_paid: number;
  total_outstanding: number;
  total_credit: number;
  status: string;
}

export interface PlayerBillingSummary {
  player_id: string;
  player_name: string;
  community_id: string;
  community_name: string;
  registration_fee: RegistrationFee;
  shuttle_cock_usage: ShuttleCockUsage;
  overall_balance: OverallBalance;
}

export interface CommunityOutstandingPlayer {
  player_id: string;
  player_name: string;
  items: OutstandingItem[];
  total_outstanding: number;
  total_credit: number;
}

/** Computed over every player in the community, so it is a correct total on any page. */
export interface CommunityOutstandingSummary {
  total_players: number;
  players_with_outstanding: number;
  total_outstanding_amount: number;
  total_credit_amount: number;
}

export interface Pagination {
  page: number;
  page_size: number;
  total_items: number;
  total_pages: number;
}

/** Paging params for the community outstanding/receipts endpoints (API defaults: page 1, page_size 20, clamped to 1..=100). Only `players` is paged. */
export interface CommunityBillingQuery {
  page?: number;
  page_size?: number;
}

export interface CommunityOutstanding {
  community_id: string;
  community_name: string;
  summary: CommunityOutstandingSummary;
  players: CommunityOutstandingPlayer[];
  pagination: Pagination;
}

export interface CommunityReceiptPlayer {
  player_id: string;
  player_name: string;
  total_paid: number;
  total_credit: number;
  receipts: ReceiptItem[];
}

/** Computed over every player in the community, so it is a correct total on any page. */
export interface CommunityReceiptsSummary {
  total_players: number;
  players_with_payments: number;
  total_paid_amount: number;
  total_credit_amount: number;
}

export interface CommunityReceipts {
  community_id: string;
  community_name: string;
  summary: CommunityReceiptsSummary;
  players: CommunityReceiptPlayer[];
  pagination: Pagination;
}

export interface CommunityBillingSummaryPlayer {
  player_id: string;
  player_name: string;
  status: string;
  total_paid: number;
  total_outstanding: number;
  total_credit: number;
}

export interface CommunityBillingSummaryFees {
  total_required: number;
  total_paid: number;
  total_outstanding: number;
  total_credit: number;
}

export interface CommunityBillingSummaryDeposits {
  total_deposits_paid: number;
  total_deposits_used: number;
  total_overflow_payments: number;
  total_remaining: number;
  total_credit: number;
}

export interface CommunityBillingSummaryBalance {
  total_required: number;
  total_paid: number;
  total_outstanding: number;
  total_credit: number;
}

export interface CommunityBillingSummaryDetail {
  total_players: number;
  registration_fees: CommunityBillingSummaryFees;
  shuttle_deposits: CommunityBillingSummaryDeposits;
  overall_balance: CommunityBillingSummaryBalance;
}

export interface CommunityBillingSummary {
  community_id: string;
  community_name: string;
  summary: CommunityBillingSummaryDetail;
  players: CommunityBillingSummaryPlayer[];
}
