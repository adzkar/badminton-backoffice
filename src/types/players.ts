export interface PlayerRegistration {
  registered: boolean;
  registered_at: string | null;
}

export interface PlayerCommunity {
  id: string;
  name: string;
}

export interface Player {
  id: string;
  tournament_id: string;
  community: PlayerCommunity;
  name: string;
  phone: string | null;
  registration: PlayerRegistration;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface CreatePlayerRequest {
  community_id: string;
  name: string;
  phone?: string;
}

export interface UpdatePlayerRequest {
  community_id?: string;
  name?: string;
  phone?: string;
}

export interface ListPlayersQuery {
  page?: number;
  page_size?: number;
  search?: string;
  include_deleted?: boolean;
  community_id?: string;
}
