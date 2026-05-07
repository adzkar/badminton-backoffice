export interface ApiErrorResponse {
  message: string;
  error?: string;
}

export interface ListResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}

export interface DetailResponse<T> {
  data: T;
  message: string;
}
