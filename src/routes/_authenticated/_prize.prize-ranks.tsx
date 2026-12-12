import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { LoadingAnimation } from "@/components/loadingAnimation/LoadingDots";

const PrizeRanksPage = lazy(() =>
  import("@/features/prize-ranks/PrizeRanksPage").then((module) => ({
    default: module.PrizeRanksPage,
  })),
);

export const Route = createFileRoute("/_authenticated/_prize/prize-ranks")({
  validateSearch: (search: Record<string, unknown>): { rank?: string } => ({
    rank: typeof search.rank === "string" ? search.rank : undefined,
  }),
  component: () => (
    <Suspense fallback={<LoadingAnimation />}>
      <PrizeRanksPage />
    </Suspense>
  ),
});
