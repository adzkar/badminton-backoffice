import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { LoadingAnimation } from "@/components/loadingAnimation/LoadingDots";

const PrizeConfigsPage = lazy(() =>
  import("@/features/prize-configs/PrizeConfigsPage").then((module) => ({
    default: module.PrizeConfigsPage,
  })),
);

export const Route = createFileRoute("/_authenticated/_prize/prize-configs")({
  component: () => (
    <Suspense fallback={<LoadingAnimation />}>
      <PrizeConfigsPage />
    </Suspense>
  ),
});
