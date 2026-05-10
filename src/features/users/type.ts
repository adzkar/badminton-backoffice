import type { User } from "@/types/users";

export type UserDataSource = User & {
  id: string;
};
