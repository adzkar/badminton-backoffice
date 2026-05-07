export interface Role {
  id: number;
  name: string;
}

export interface ListRolesQuery {
  page?: number;
  page_size?: number;
  search?: string;
}
