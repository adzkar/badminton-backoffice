import type { InitRecordType } from "@/components/table/type";
import { Tournament, TournamentStatus } from "@/types/tournaments";

export type TournamentDataSource = InitRecordType & Tournament;

export const STATUS_CONFIG: Record<
  TournamentStatus,
  { label: string; color: "success" | "info" | "warning" | "error" | "neutral" }
> = {
  draft: { label: "Draft", color: "neutral" },
  upcoming: { label: "Upcoming", color: "info" },
  active: { label: "Active", color: "success" },
  completed: { label: "Completed", color: "info" },
  cancelled: { label: "Cancelled", color: "error" },
};
