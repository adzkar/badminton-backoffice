export interface Court {
  id: string;
  tournament_id: string;
  name: string;
  deleted_at: string | null;
}

export interface CreateCourtRequest {
  name: string;
}

export interface UpdateCourtRequest {
  name?: string;
}

export interface ListCourtsQuery {
  /** Fetch every page (100 per request) and ignore `page`/`page_size`. */
  all?: boolean;
  page?: number;
  page_size?: number;
  search?: string;
  include_deleted?: boolean;
}
