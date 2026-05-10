import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { LoadingAnimation } from "@/components/loadingAnimation/LoadingDots";

const GroupStandingsPage = lazy(() =>
  import("@/features/group-standings").then((module) => ({
    default: module.GroupStandingsPage,
  })),
);

export const Route = createFileRoute("/_authenticated/group-standings")({
  component: () => (
    <Suspense fallback={<LoadingAnimation />}>
      <GroupStandingsPage />
    </Suspense>
  ),
});
