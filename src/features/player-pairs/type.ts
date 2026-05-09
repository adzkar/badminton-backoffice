import type { InitRecordType } from "@/components/table/type";
import type { PlayerPair, PairStatus } from "@/types/player-pairs";

export type PlayerPairDataSource = InitRecordType & PlayerPair;

export const PAIR_STATUS_CONFIG: Record<
  PairStatus,
  { label: string; color: "success" | "info" | "warning" | "error" | "neutral" }
> = {
  active: { label: "Active", color: "success" },
  disqualified: { label: "Disqualified", color: "error" },
};
