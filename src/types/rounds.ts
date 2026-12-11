export interface Round {
  id: string;
  phase: {
    id: string;
    name: string;
  };
  name: string;
  sequence: number;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface CreateRoundRequest {
  name: string;
  sequence: number;
}

export interface UpdateRoundRequest {
  name?: string;
  sequence?: number;
}

export interface ListRoundsQuery {
  /** Fetch every page (100 per request) and ignore `page`/`page_size`. */
  all?: boolean;
  page?: number;
  page_size?: number;
  search?: string;
  include_deleted?: boolean;
}
