import { createFileRoute, redirect } from "@tanstack/react-router";
import { storage, StorageKey } from "@/utils/storage";
import { ROLES } from "@/constants/auth";
import { lazy, Suspense } from "react";
import { LoadingAnimation } from "@/components/loadingAnimation/LoadingDots";

const LoginPage = lazy(() =>
  import("@/features/login/LoginPage").then((module) => ({
    default: module.LoginPage,
  })),
);

export const Route = createFileRoute("/login")({
  beforeLoad: () => {
    const token = storage.get(StorageKey.AuthToken);
    if (!token) return;

    const rawRoles = storage.get(StorageKey.UserRoles);
    const roles: string[] = rawRoles ? JSON.parse(rawRoles) : [];

    if (roles.includes(ROLES.SUPERADMIN) || roles.includes(ROLES.ADMIN)) {
      throw redirect({ to: "/" });
    } else {
      throw redirect({ to: "/login" });
    }
  },
  component: () => {
    return (
      <Suspense fallback={<LoadingAnimation />}>
        <LoginPage />
      </Suspense>
    );
  },
});
