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
  /** Fetch every page (100 per request) and ignore `page`/`page_size`. */
  all?: boolean;
  page?: number;
  page_size?: number;
  search?: string;
  include_deleted?: boolean;
}
