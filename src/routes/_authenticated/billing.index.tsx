import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { LoadingAnimation } from "@/components/loadingAnimation/LoadingDots";

const BillingPage = lazy(() =>
  import("@/features/billing/BillingPage").then((module) => ({
    default: module.BillingPage,
  })),
);

export const Route = createFileRoute("/_authenticated/billing/")({
  component: () => (
    <Suspense fallback={<LoadingAnimation />}>
      <BillingPage />
    </Suspense>
  ),
});
