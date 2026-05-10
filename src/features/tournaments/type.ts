import type { InitRecordType } from "@/components/table/type";
import { Tournament, TournamentStatus } from "@/types/tournaments";

export type TournamentDataSource = InitRecordType & Tournament;

export const STATUS_CONFIG: Record<TournamentStatus, { label: string; className: string }> = {
  draft: { label: "Draft", className: "chip chip-neutral" },
  upcoming: { label: "Upcoming", className: "chip chip-info" },
  active: { label: "Active", className: "chip chip-success" },
  completed: { label: "Completed", className: "chip chip-primary" },
  cancelled: { label: "Cancelled", className: "chip chip-danger" },
};
