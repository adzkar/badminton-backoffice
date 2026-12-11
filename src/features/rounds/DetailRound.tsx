import { Dialog } from "@/components/dialog/Dialog";
import { DataList } from "@/components/dataList/DataList";
import { LoadingAnimation } from "@/components/loadingAnimation/LoadingDots";
import { useGetRound } from "@/services/rounds";
import { formatDate } from "@/utils/date";
import type { Round } from "@/types/rounds";
import type { DataListItem } from "@/components/dataList/type";

interface DetailRoundProps {
  isOpen: boolean;
  onClose: () => void;
  id: string;
  phaseId: string;
}

const roundDetailItems: DataListItem<Round>[] = [
  {
    label: "ID",
    fnDataIndex: (record) => record.id,
  },
  {
    label: "Name",
    fnDataIndex: (record) => record.name,
  },
  {
    label: "Sequence",
    fnDataIndex: (record) => record.sequence,
  },
  {
    label: "Phase",
    fnDataIndex: (record) => record.phase.name,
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

export const DetailRound = (props: DetailRoundProps) => {
  const { isOpen, onClose, id, phaseId } = props;

  const { data, isLoading } = useGetRound(phaseId, id);

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="Round Details" className="min-w-120">
      {isLoading ? (
        <LoadingAnimation />
      ) : data?.data ? (
        <DataList data={data.data} items={roundDetailItems} />
      ) : (
        <p className="text-secondary">No data available.</p>
      )}
    </Dialog>
  );
};
