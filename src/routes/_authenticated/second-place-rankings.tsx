import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { LoadingAnimation } from "@/components/loadingAnimation/LoadingDots";

const SecondPlaceRankingsPage = lazy(() =>
  import("@/features/second-place-rankings/SecondPlaceRankingsPage").then((module) => ({
    default: module.SecondPlaceRankingsPage,
  })),
);

export const Route = createFileRoute("/_authenticated/second-place-rankings")({
  component: () => (
    <Suspense fallback={<LoadingAnimation />}>
      <SecondPlaceRankingsPage />
    </Suspense>
  ),
});
