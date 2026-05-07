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
  page?: number;
  page_size?: number;
  search?: string;
}
