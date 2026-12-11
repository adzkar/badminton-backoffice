import type { ListResponse } from "@/types/common";

/** Gross prize per pair at one rank (`TournamentPrizeDto`). Amounts are integer IDR. */
export interface PrizeConfig {
  id: string;
  tournament_id: string;
  rank: number;
  /** Gross amount each pair at this rank receives. */
  amount: number;
  /** How many pairs may hold this rank (joint places, e.g. 2 at rank 3). */
  max_pairs: number;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface CreatePrizeConfigRequest {
  /** >= 1. Cannot be changed later: delete and recreate to move it. */
  rank: number;
  /** >= 0. */
  amount: number;
  /** >= 1, API default 1. */
  max_pairs?: number;
}

export interface UpdatePrizeConfigRequest {
  amount?: number;
  max_pairs?: number;
}

export interface ListPrizeConfigsQuery {
  include_deleted?: boolean;
}

export interface PrizeRankPlayer {
  id: string;
  name: string;
  /** Community display name. */
  community: string;
}

/** Placement of a pair at a rank (`PrizeRankDto`). Money fields are calculated by the API. */
export interface PrizeRank {
  id: string;
  tournament_id: string;
  rank: number;
  pair_id: string;
  player1: PrizeRankPlayer | null;
  player2: PrizeRankPlayer | null;
  gross_amount: number;
  shuttle_deduction: number;
  net_amount: number;
  paid_at: string | null;
  paid_by: string | null;
  voided_at: string | null;
  voided_by: string | null;
  created_at: string;
  deleted_at: string | null;
}

/** Placement only: the API rejects any money field with `400`. */
export interface CreatePrizeRankRequest {
  rank: number;
  pair_id: string;
}

export interface UpdatePrizeRankRequest {
  rank?: number;
  pair_id?: string;
}

export type PrizePaymentMethod = "cash" | "transfer";

export interface MarkPrizeRankPaidRequest {
  payment_method: PrizePaymentMethod;
}

export interface ListPrizeRanksQuery {
  /** Fetch every page (100 per request) and ignore `page`/`page_size`. */
  all?: boolean;
  page?: number;
  page_size?: number;
  include_deleted?: boolean;
}

/** `GET /prize-configs` returns a plain array in `data`, not a paginated list. */
export type ListPrizeConfigsResponse = { message: string; data: PrizeConfig[] };
export type ListPrizeRanksResponse = ListResponse<PrizeRank>;
