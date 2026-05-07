export interface Community {
  id: string;
  tournament_id: string;
  name: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface CreateCommunityRequest {
  name: string;
}

export interface UpdateCommunityRequest {
  name?: string;
}

export interface ListCommunitiesQuery {
  page?: number;
  page_size?: number;
  search?: string;
  include_deleted?: boolean;
}
