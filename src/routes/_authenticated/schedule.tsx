import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { LoadingAnimation } from "@/components/loadingAnimation/LoadingDots";

const SchedulePage = lazy(() =>
  import("@/features/matches/SchedulePage").then((module) => ({
    default: module.SchedulePage,
  })),
);

export const Route = createFileRoute("/_authenticated/schedule")({
  validateSearch: (search: Record<string, unknown>) => ({
    phase: typeof search.phase === "string" ? search.phase : undefined,
  }),
  component: () => (
    <Suspense fallback={<LoadingAnimation />}>
      <SchedulePage />
    </Suspense>
  ),
});
