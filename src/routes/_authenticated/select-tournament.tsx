import { createFileRoute } from "@tanstack/react-router";
import { SelectTournamentPage } from "@/features/select-tournament";

export const Route = createFileRoute("/_authenticated/select-tournament")({
  component: SelectTournamentPage,
});
