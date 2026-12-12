import { Dialog } from "@/components/dialog/Dialog";
import { DataList } from "@/components/dataList/DataList";
import { LoadingAnimation } from "@/components/loadingAnimation/LoadingDots";
import { useGetPlayerPair } from "@/services/player-pairs";
import { formatDate } from "@/utils/date";
import { Chip } from "@/components/chip/Chip";
import type { PlayerPair } from "@/types/player-pairs";
import type { DataListItem } from "@/components/dataList/type";
import { PAIR_STATUS_CONFIG } from "./type";

interface DetailPlayerPairProps {
  isOpen: boolean;
  onClose: () => void;
  id: string;
  tournamentId: string;
}

const pairDetailItems: DataListItem<PlayerPair>[] = [
  {
    label: "Player 1",
    fnDataIndex: (record) => record.player1.name,
    render: (record) => (
      <div>
        <div>{record.player1.name}</div>
        <div className="text-secondary text-sm">{record.player1.community.name}</div>
      </div>
    ),
  },
  {
    label: "Player 2",
    fnDataIndex: (record) => record.player2.name,
    render: (record) => (
      <div>
        <div>{record.player2.name}</div>
        <div className="text-secondary text-sm">{record.player2.community.name}</div>
      </div>
    ),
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
    label: "Pair Status",
    fnDataIndex: (record) => record.status,
    render: (record) => (
      <Chip color={PAIR_STATUS_CONFIG[record.status].color} size="sm">
        {PAIR_STATUS_CONFIG[record.status].label}
      </Chip>
    ),
  },
  {
    label: "Notes",
    fnDataIndex: (record) => record.notes ?? "",
    render: (record) => <span className="text-secondary">{record.notes ?? "-"}</span>,
  },
  {
    label: "Player 1 Registered",
    fnDataIndex: (record) => record.player1.registration.registered,
    render: (record) => (
      <Chip color={record.player1.registration.registered ? "success" : "neutral"} size="sm">
        {record.player1.registration.registered ? "Yes" : "No"}
      </Chip>
    ),
  },
  {
    label: "Player 2 Registered",
    fnDataIndex: (record) => record.player2.registration.registered,
    render: (record) => (
      <Chip color={record.player2.registration.registered ? "success" : "neutral"} size="sm">
        {record.player2.registration.registered ? "Yes" : "No"}
      </Chip>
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

export const DetailPlayerPair = (props: DetailPlayerPairProps) => {
  const { isOpen, onClose, id, tournamentId } = props;

  const { data, isLoading } = useGetPlayerPair(tournamentId, id);

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="Player Pair Details" className="min-w-120">
      {isLoading ? (
        <LoadingAnimation />
      ) : data?.data ? (
        <DataList data={data.data} items={pairDetailItems} />
      ) : (
        <p className="text-secondary">No data available.</p>
      )}
    </Dialog>
  );
};
