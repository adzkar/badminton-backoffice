import type { InitRecordType } from "@/components/table/type";
import type { Phase, PhaseType } from "@/types/phases";
import type { ChipColorsType } from "@/components/chip/type";

export type PhaseDataSource = InitRecordType & Phase;

export const PHASE_TYPE_CONFIG: Record<PhaseType, { label: string; color: ChipColorsType }> = {
  group: { label: "Group", color: "info" },
  knockout: { label: "Knockout", color: "warning" },
  playoff: { label: "Playoff", color: "success" },
};
