import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { LoadingAnimation } from "@/components/loadingAnimation/LoadingDots";

const PlayerBillingPage = lazy(() =>
  import("@/features/billing/player/PlayerBillingPage").then((module) => ({
    default: module.PlayerBillingPage,
  })),
);

export const Route = createFileRoute("/_authenticated/billing/players/$playerId")({
  component: RouteComponent,
});

function RouteComponent() {
  const { playerId } = Route.useParams();

  return (
    <Suspense fallback={<LoadingAnimation />}>
      <PlayerBillingPage playerId={playerId} />
    </Suspense>
  );
}
