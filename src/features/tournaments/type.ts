import type { InitRecordType } from "@/components/table/type";
import { Tournament, TournamentStatus } from "@/types/tournaments";

export type TournamentDataSource = InitRecordType & Tournament;

/** Chip colour per status; labels come from the `tournaments` messages. */
export const STATUS_CONFIG: Record<
  TournamentStatus,
  { color: "success" | "info" | "warning" | "error" | "neutral" }
> = {
  draft: { color: "neutral" },
  upcoming: { color: "info" },
  active: { color: "success" },
  completed: { color: "info" },
  cancelled: { color: "error" },
};
