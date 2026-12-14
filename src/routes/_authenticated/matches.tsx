import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { LoadingAnimation } from "@/components/loadingAnimation/LoadingDots";

const MatchesPage = lazy(() =>
  import("@/features/matches/MatchesPage").then((module) => ({
    default: module.MatchesPage,
  })),
);

export const Route = createFileRoute("/_authenticated/matches")({
  validateSearch: (search: Record<string, unknown>): { phase?: string; createMatch?: true } => ({
    phase: typeof search.phase === "string" ? search.phase : undefined,
    createMatch: search.createMatch === true ? true : undefined,
  }),
  component: () => (
    <Suspense fallback={<LoadingAnimation />}>
      <MatchesPage />
    </Suspense>
  ),
});
