export interface ApiErrorResponse {
  message: string;
  error?: string;
}

export interface ListResponse<T> {
  message: string;
  data: {
    items: T[];
    total: number;
    page: number;
    limit: number;
  };
}

export interface DetailResponse<T> {
  data: T;
  message: string;
}
