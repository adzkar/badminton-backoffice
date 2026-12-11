import { UserRole } from "@/constants/user";

export interface User {
  id: string;
  name: string;
  email: string;
  roles: UserRole[];
  tournament_ids: string[];
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface CreateUserRequest {
  name: string;
  email: string;
  password: string;
  role_id: number;
  tournament_ids?: string[];
}

export interface UpdateUserRequest {
  name?: string;
  email?: string;
  role_id?: number;
  tournament_ids?: string[];
}

export interface ListUsersQuery {
  page?: number;
  page_size?: number;
  search?: string;
  include_deleted?: boolean;
}
