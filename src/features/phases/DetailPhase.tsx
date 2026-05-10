import { Dialog } from "@/components/dialog/Dialog";
import { DataList } from "@/components/dataList/DataList";
import { Chip } from "@/components/chip/Chip";
import { LoadingAnimation } from "@/components/loadingAnimation/LoadingDots";
import { useGetPhase } from "@/services/phases";
import { formatDate } from "@/utils/date";
import type { Phase } from "@/types/phases";
import type { DataListItem } from "@/components/dataList/type";
import { PHASE_TYPE_CONFIG } from "./type";

interface DetailPhaseProps {
  isOpen: boolean;
  onClose: () => void;
  id: string;
  tournamentId: string;
}

const phaseDetailItems: DataListItem<Phase>[] = [
  {
    label: "ID",
    fnDataIndex: (record) => record.id,
  },
  {
    label: "Name",
    fnDataIndex: (record) => record.name,
  },
  {
    label: "Phase Type",
    fnDataIndex: (record) => record.phase_type,
    render: (record) => {
      const cfg = PHASE_TYPE_CONFIG[record.phase_type] ?? {
        label: record.phase_type,
        color: "neutral" as const,
      };
      return <Chip color={cfg.color}>{cfg.label}</Chip>;
    },
  },
  {
    label: "Sequence",
    fnDataIndex: (record) => record.sequence,
  },
  {
    label: "Tournament ID",
    fnDataIndex: (record) => record.tournament_id,
  },
  {
    label: "Status",
    fnDataIndex: (record) => (record.deleted_at ? "Deleted" : "Active"),
    render: (record) => (
      <span className={record.deleted_at ? "text-error" : "text-success"}>
        {record.deleted_at ? "Deleted" : "Active"}
      </span>
    ),
  },
  {
    label: "Created At",
    fnDataIndex: (record) => record.created_at,
    render: (record) => formatDate(record.created_at),
  },
  {
    label: "Updated At",
    fnDataIndex: (record) => record.updated_at,
    render: (record) => formatDate(record.updated_at),
  },
  {
    label: "Deleted At",
    fnDataIndex: (record) => record.deleted_at ?? "-",
    render: (record) => (record.deleted_at ? formatDate(record.deleted_at) : "-"),
  },
];

export const DetailPhase = (props: DetailPhaseProps) => {
  const { isOpen, onClose, id, tournamentId } = props;

  const { data, isLoading } = useGetPhase(tournamentId, id);

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="Phase Details" className="min-w-120">
      {isLoading ? (
        <LoadingAnimation />
      ) : data?.data ? (
        <DataList data={data.data} items={phaseDetailItems} />
      ) : (
        <p className="text-secondary">No data available.</p>
      )}
    </Dialog>
  );
};
