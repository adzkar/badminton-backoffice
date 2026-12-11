export type TournamentStatus = "draft" | "upcoming" | "active" | "completed" | "cancelled";

export interface Tournament {
  id: string;
  name: string;
  started_at: string | null;
  ended_at: string | null;
  registration_fee: number;
  shuttle_deposit: number;
  shuttle_price: number;
  status: TournamentStatus;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface TournamentRequest {
  name: string;
  started_at?: string;
  ended_at?: string;
  registration_fee?: number;
  shuttle_deposit?: number;
  shuttle_price?: number;
  status?: TournamentStatus;
}

export interface ListTournamentsQuery {
  page?: number;
  page_size?: number;
  search?: string;
  include_deleted?: boolean;
}
