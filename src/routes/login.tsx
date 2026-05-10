import { createFileRoute, redirect } from "@tanstack/react-router";
import { LoginPage } from "@/features/login";
import { storage, StorageKey } from "@/utils/storage";
import { ROLES } from "@/constants/auth";

export const Route = createFileRoute("/login")({
  beforeLoad: () => {
    const token = storage.get(StorageKey.AuthToken);
    if (!token) return;

    const rawRoles = storage.get(StorageKey.UserRoles);
    const roles: string[] = rawRoles ? JSON.parse(rawRoles) : [];

    if (roles.includes(ROLES.SUPERADMIN)) {
      throw redirect({ to: "/tournaments" });
    } else if (roles.includes(ROLES.ADMIN)) {
      throw redirect({ to: "/select-tournament" });
    } else {
      throw redirect({ to: "/login" });
    }
  },
  component: LoginPage,
});
