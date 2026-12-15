import type { InitRecordType } from "@/components/table/type";
import type { Phase, PhaseType } from "@/types/phases";
import type { ChipColorsType } from "@/components/chip/type";

export type PhaseDataSource = InitRecordType & Phase;

/** Chip color per phase type; labels come from the `phases` dictionary. */
export const PHASE_TYPE_COLOR: Record<PhaseType, ChipColorsType> = {
  group: "info",
  knockout: "warning",
  playoff: "success",
};
