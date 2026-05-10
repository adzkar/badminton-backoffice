import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { LoadingAnimation } from "@/components/loadingAnimation/LoadingDots";

const TransactionsPage = lazy(() =>
  import("@/features/transactions/TransactionsPage").then((module) => ({
    default: module.TransactionsPage,
  })),
);

export const Route = createFileRoute("/_authenticated/transactions")({
  component: () => (
    <Suspense fallback={<LoadingAnimation />}>
      <TransactionsPage />
    </Suspense>
  ),
});
