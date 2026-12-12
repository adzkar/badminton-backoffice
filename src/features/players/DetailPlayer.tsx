import { Dialog } from "@/components/dialog/Dialog";
import { DataList } from "@/components/dataList/DataList";
import { LoadingAnimation } from "@/components/loadingAnimation/LoadingDots";
import { useGetPlayer } from "@/services/players";
import { formatDate } from "@/utils/date";
import { Chip } from "@/components/chip/Chip";
import type { Player } from "@/types/players";
import type { DataListItem } from "@/components/dataList/type";

interface DetailPlayerProps {
  isOpen: boolean;
  onClose: () => void;
  id: string;
  tournamentId: string;
}

const playerDetailItems: DataListItem<Player>[] = [
  {
    label: "Name",
    fnDataIndex: (record) => record.name,
  },
  {
    label: "Community",
    fnDataIndex: (record) => record.community.name,
    render: (record) => <span className="text-secondary">{record.community.name}</span>,
  },
  {
    label: "Phone",
    fnDataIndex: (record) => record.phone ?? "",
    render: (record) => <span className="text-secondary">{record.phone ?? "-"}</span>,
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
    label: "Registered",
    fnDataIndex: (record) => record.registration.registered,
    render: (record) => (
      <Chip color={record.registration.registered ? "success" : "neutral"} size="sm">
        {record.registration.registered ? "Yes" : "No"}
      </Chip>
    ),
  },
  {
    label: "Registered At",
    fnDataIndex: (record) => record.registration.registered_at ?? "",
    render: (record) => (
      <span className="text-secondary">
        {record.registration.registered_at ? formatDate(record.registration.registered_at) : "-"}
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

export const DetailPlayer = (props: DetailPlayerProps) => {
  const { isOpen, onClose, id, tournamentId } = props;

  const { data, isLoading } = useGetPlayer(tournamentId, id);

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="Player Details" className="min-w-120">
      {isLoading ? (
        <LoadingAnimation />
      ) : data?.data ? (
        <DataList data={data.data} items={playerDetailItems} />
      ) : (
        <p className="text-secondary">No data available.</p>
      )}
    </Dialog>
  );
};
