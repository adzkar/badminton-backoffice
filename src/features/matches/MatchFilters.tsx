import { Select } from "@/components/input/Select";
import type { SelectOption } from "@/components/input/types";
import { MATCH_STATUS_CONFIG } from "./type";
import { useMessages } from "@/i18n/locale";
import { matchActions } from "@/i18n/messages/matchActions";

interface MatchFiltersProps {
  selectedStatus: string;
  selectedCourt: string;
  selectedCommunity: string;
  onStatusChange: (value: string) => void;
  onCourtChange: (value: string) => void;
  onCommunityChange: (value: string) => void;
  courtOptions: SelectOption<string>[];
  communityOptions: SelectOption<string>[];
}

export const MatchFilters = (props: MatchFiltersProps) => {
  const {
    selectedStatus,
    selectedCourt,
    selectedCommunity,
    onStatusChange,
    onCourtChange,
    onCommunityChange,
    courtOptions,
    communityOptions,
  } = props;
  const statusLabels = useMessages(matchActions).status;

  const statusOptions: SelectOption<string>[] = [
    { label: "All Status", value: "" },
    // Legacy `created` rows still render a chip but are not offered as a filter.
    ...(Object.keys(MATCH_STATUS_CONFIG) as Array<keyof typeof MATCH_STATUS_CONFIG>)
      .filter((value) => value !== "created")
      .map((value) => ({ label: statusLabels[value], value })),
  ];

  return (
    <div className="flex gap-4 mb-6 max-md:flex-wrap">
      <Select
        label="Status"
        name="status-filter"
        value={selectedStatus}
        options={statusOptions}
        onChange={onStatusChange}
        size="sm"
        className="min-w-48 max-sm:w-full max-sm:min-w-0"
      />

      <Select
        label="Court"
        name="court-filter"
        value={selectedCourt}
        options={courtOptions}
        onChange={onCourtChange}
        size="sm"
        className="min-w-48 max-sm:w-full max-sm:min-w-0"
      />

      <Select
        label="Community"
        name="community-filter"
        value={selectedCommunity}
        options={communityOptions}
        onChange={onCommunityChange}
        size="sm"
        className="min-w-48 max-sm:w-full max-sm:min-w-0"
      />
    </div>
  );
};
