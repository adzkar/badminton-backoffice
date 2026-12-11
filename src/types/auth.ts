import { ROLES } from "@/constants/auth";

export type Role = (typeof ROLES)[keyof typeof ROLES];

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  roles: Role[];
  created_at: string;
  updated_at: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}
