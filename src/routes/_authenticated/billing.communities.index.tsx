import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { LoadingAnimation } from "@/components/loadingAnimation/LoadingDots";

const CommunitiesBillingPage = lazy(() =>
  import("@/features/billing/community/CommunitiesBillingPage").then((module) => ({
    default: module.CommunitiesBillingPage,
  })),
);

export const Route = createFileRoute("/_authenticated/billing/communities/")({
  component: () => (
    <Suspense fallback={<LoadingAnimation />}>
      <CommunitiesBillingPage />
    </Suspense>
  ),
});
