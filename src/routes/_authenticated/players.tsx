import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { LoadingAnimation } from "@/components/loadingAnimation/LoadingDots";

const PlayersPage = lazy(() =>
  import("@/features/players/PlayersPage").then((module) => ({
    default: module.PlayersPage,
  })),
);

export const Route = createFileRoute("/_authenticated/players")({
  component: () => (
    <Suspense fallback={<LoadingAnimation />}>
      <PlayersPage />
    </Suspense>
  ),
});
