import { createFileRoute } from "@tanstack/react-router";
import { TournamentsPage } from "@/features/tournaments";

export const Route = createFileRoute("/_authenticated/tournaments")({
  component: TournamentsPage,
});
