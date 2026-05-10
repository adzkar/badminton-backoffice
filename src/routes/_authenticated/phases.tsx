import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { LoadingAnimation } from "@/components/loadingAnimation/LoadingDots";

const PhasesPage = lazy(() =>
  import("@/features/phases/PhasesPage").then((module) => ({
    default: module.PhasesPage,
  })),
);

export const Route = createFileRoute("/_authenticated/phases")({
  component: () => (
    <Suspense fallback={<LoadingAnimation />}>
      <PhasesPage />
    </Suspense>
  ),
});
