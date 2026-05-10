import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { LoadingAnimation } from "@/components/loadingAnimation/LoadingDots";

const GroupsPage = lazy(() =>
  import("@/features/groups").then((module) => ({
    default: module.GroupsPage,
  })),
);

export const Route = createFileRoute("/_authenticated/groups")({
  component: () => (
    <Suspense fallback={<LoadingAnimation />}>
      <GroupsPage />
    </Suspense>
  ),
});
