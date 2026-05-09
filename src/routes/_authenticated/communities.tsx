import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { LoadingAnimation } from "@/components/loadingAnimation/LoadingDots";

const CommunitiesPage = lazy(() =>
  import("@/features/communities").then((module) => ({
    default: module.CommunitiesPage,
  })),
);

export const Route = createFileRoute("/_authenticated/communities")({
  component: () => (
    <Suspense fallback={<LoadingAnimation />}>
      <CommunitiesPage />
    </Suspense>
  ),
});
