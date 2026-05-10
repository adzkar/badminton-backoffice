import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { LoadingAnimation } from "@/components/loadingAnimation/LoadingDots";

const UsersPage = lazy(() =>
  import("@/features/users/UsersPage").then((module) => ({
    default: module.UsersPage,
  })),
);

export const Route = createFileRoute("/_authenticated/users")({
  component: () => (
    <Suspense fallback={<LoadingAnimation />}>
      <UsersPage />
    </Suspense>
  ),
});
