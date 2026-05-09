import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { LoadingAnimation } from "@/components/loadingAnimation/LoadingDots";

const PlayerPairsPage = lazy(() =>
  import("@/features/player-pairs/PlayerPairsPage").then((module) => ({
    default: module.PlayerPairsPage,
  })),
);

export const Route = createFileRoute("/_authenticated/player-pairs")({
  component: () => (
    <Suspense fallback={<LoadingAnimation />}>
      <PlayerPairsPage />
    </Suspense>
  ),
});
