export interface GroupMember {
  id: string;
  pair_id: string;
  player1: {
    id: string;
    name: string;
    community: string;
  };
  player2: {
    id: string;
    name: string;
    community: string;
  };
}

export interface Group {
  id: string;
  tournament_id: string;
  name: string;
  members: GroupMember[];
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface CreateGroupRequest {
  name: string;
  pair_ids: string[];
}

export interface UpdateGroupRequest {
  name?: string;
  pair_ids?: string[];
}

export interface ListGroupsQuery {
  /** Fetch every page (100 per request) and ignore `page`/`page_size`. */
  all?: boolean;
  page?: number;
  page_size?: number;
  search?: string;
  include_deleted?: boolean;
}
