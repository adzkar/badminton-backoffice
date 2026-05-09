import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const TournamentsPage = lazy(() =>
  import("@/features/tournaments").then((module) => ({
    default: module.TournamentsPage,
  })),
);

export const Route = createFileRoute("/_authenticated/tournaments")({
  component: TournamentsPage,
});
