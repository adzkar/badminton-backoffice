import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { LoadingAnimation } from "@/components/loadingAnimation/LoadingDots";

const TournamentsPage = lazy(() =>
  import("@/features/tournaments/TournamentsPage").then((module) => ({
    default: module.TournamentsPage,
  })),
);

export const Route = createFileRoute("/_authenticated/tournaments")({
  component: () => (
    <Suspense fallback={<LoadingAnimation />}>
      <TournamentsPage />
    </Suspense>
  ),
});
