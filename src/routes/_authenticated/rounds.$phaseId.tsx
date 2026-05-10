import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { LoadingAnimation } from "@/components/loadingAnimation/LoadingDots";

const RoundsPage = lazy(() =>
  import("@/features/rounds/RoundsPage").then((module) => ({
    default: module.RoundsPage,
  })),
);

export const Route = createFileRoute("/_authenticated/rounds/$phaseId")({
  component: RouteComponent,
});

function RouteComponent() {
  const { phaseId } = Route.useParams();

  return (
    <Suspense fallback={<LoadingAnimation />}>
      <RoundsPage phaseId={phaseId} />
    </Suspense>
  );
}
