import { Dialog } from "@/components/dialog/Dialog";
import { DataList } from "@/components/dataList/DataList";
import { LoadingAnimation } from "@/components/loadingAnimation/LoadingDots";
import { useGetCourt } from "@/services/courts";
import { formatDate } from "@/utils/date";
import type { Court } from "@/types/courts";
import type { DataListItem } from "@/components/dataList/type";

interface DetailCourtProps {
  isOpen: boolean;
  onClose: () => void;
  id: string;
  tournamentId: string;
}

const courtDetailItems: DataListItem<Court>[] = [
  {
    label: "ID",
    fnDataIndex: (record) => record.id,
  },
  {
    label: "Name",
    fnDataIndex: (record) => record.name,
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
    label: "Deleted At",
    fnDataIndex: (record) => record.deleted_at ?? "-",
    render: (record) => (record.deleted_at ? formatDate(record.deleted_at) : "-"),
  },
];

export const DetailCourt = (props: DetailCourtProps) => {
  const { isOpen, onClose, id, tournamentId } = props;

  const { data, isLoading } = useGetCourt(tournamentId, id);

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="Court Details" className="min-w-120">
      {isLoading ? (
        <LoadingAnimation />
      ) : data?.data ? (
        <DataList data={data.data} items={courtDetailItems} />
      ) : (
        <p className="text-secondary">No data available.</p>
      )}
    </Dialog>
  );
};
