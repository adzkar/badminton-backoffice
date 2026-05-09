import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { LoadingAnimation } from "@/components/loadingAnimation/LoadingDots";

const CourtsPage = lazy(() =>
  import("@/features/courts/CourtsPage").then((module) => ({
    default: module.CourtsPage,
  })),
);

export const Route = createFileRoute("/_authenticated/courts")({
  component: () => (
    <Suspense fallback={<LoadingAnimation />}>
      <CourtsPage />
    </Suspense>
  ),
});
