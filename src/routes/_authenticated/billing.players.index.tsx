import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { LoadingAnimation } from "@/components/loadingAnimation/LoadingDots";

const PlayersBillingPage = lazy(() =>
  import("@/features/billing/player/PlayersBillingPage").then((module) => ({
    default: module.PlayersBillingPage,
  })),
);

export const Route = createFileRoute("/_authenticated/billing/players/")({
  component: () => (
    <Suspense fallback={<LoadingAnimation />}>
      <PlayersBillingPage />
    </Suspense>
  ),
});
