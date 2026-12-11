export interface TournamentPlayer {
  id: string;
  name: string;
  community: string | null;
  registration: {
    registered: boolean;
    registered_at: string | null;
  };
}

export interface TournamentPlayerDetail {
  id: string;
  name: string;
  community: string | null;
  tournament: {
    id: string;
    name: string;
  };
  registration: {
    registered: boolean;
    registered_at: string | null;
  };
}

export interface Registration {
  player_id: string;
  tournament_id: string;
  registered_at: string;
  registered_by: string;
  device_info: string | null;
}

export interface RegistrationSummary {
  total_players: number;
  registered: number;
  unregistered: number;
  registration_rate: number;
}

export interface RegisterPlayerRequest {
  device_info?: string;
}

export interface ListTournamentPlayersQuery {
  page?: number;
  page_size?: number;
  search?: string;
  include_deleted?: boolean;
}
