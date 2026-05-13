import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { LoadingAnimation } from "@/components/loadingAnimation/LoadingDots";

const CommunityBillingPage = lazy(() =>
  import("@/features/billing/community/CommunityBillingPage").then((module) => ({
    default: module.CommunityBillingPage,
  })),
);

export const Route = createFileRoute("/_authenticated/billing/communities/$communityId")({
  component: RouteComponent,
});

function RouteComponent() {
  const { communityId } = Route.useParams();

  return (
    <Suspense fallback={<LoadingAnimation />}>
      <CommunityBillingPage communityId={communityId} />
    </Suspense>
  );
}
