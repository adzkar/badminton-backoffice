export type PairStatus = "active" | "disqualified";

export interface PairPlayer {
  id: string;
  name: string;
  registration: {
    registered: boolean;
    registered_at: string | null;
  };
  community: {
    id: string;
    name: string;
  };
}

export interface PlayerPair {
  id: string;
  tournament_id: string;
  player1: PairPlayer;
  player2: PairPlayer;
  status: PairStatus;
  notes: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface CreatePlayerPairRequest {
  player1_id: string;
  player2_id: string;
  status: PairStatus;
  notes?: string;
}

export interface UpdatePlayerPairRequest {
  player1_id?: string;
  player2_id?: string;
  status?: PairStatus;
  notes?: string;
}

export interface ListPlayerPairsQuery {
  /** Fetch every page (100 per request) and ignore `page`/`page_size`. */
  all?: boolean;
  page?: number;
  page_size?: number;
  search?: string;
  include_deleted?: boolean;
  community_id?: string;
}
