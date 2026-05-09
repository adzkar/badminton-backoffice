import { Dialog } from "@/components/dialog/Dialog";
import { Chip } from "@/components/chip/Chip";
import { DataList } from "@/components/dataList/DataList";
import { LoadingAnimation } from "@/components/loadingAnimation/LoadingDots";
import { useGetTournament } from "@/services/tournaments";
import { formatDate } from "@/utils/date";
import { formatCurrency } from "@/utils/string";
import { STATUS_CONFIG } from "./type";
import type { Tournament } from "@/types/tournaments";
import type { DataListItem } from "@/components/dataList/type";

interface DetailTournamentProps {
  isOpen: boolean;
  onClose: () => void;
  id: string;
}

const tournamentDetailItems: DataListItem<Tournament>[] = [
  {
    label: "Name",
    fnDataIndex: (record) => record.name,
  },
  {
    label: "Status",
    fnDataIndex: (record) => record.status,
    render: (record) => {
      const cfg = STATUS_CONFIG[record.status];
      return <Chip color={cfg.color}>{cfg.label}</Chip>;
    },
  },
  {
    label: "Start Date",
    fnDataIndex: (record) => record.started_at ?? "-",
    render: (record) => formatDate(record.started_at),
  },
  {
    label: "End Date",
    fnDataIndex: (record) => record.ended_at ?? "-",
    render: (record) => formatDate(record.ended_at),
  },
  {
    label: "Registration Fee",
    fnDataIndex: (record) => record.registration_fee,
    render: (record) => formatCurrency(record.registration_fee),
  },
  {
    label: "Shuttle Deposit",
    fnDataIndex: (record) => record.shuttle_deposit,
    render: (record) => formatCurrency(record.shuttle_deposit),
  },
  {
    label: "Shuttle Price",
    fnDataIndex: (record) => record.shuttle_price,
    render: (record) => formatCurrency(record.shuttle_price),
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
];

export const DetailTournament = (props: DetailTournamentProps) => {
  const { isOpen, onClose, id } = props;

  const { data, isLoading } = useGetTournament(id);

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="Tournament Details" className="min-w-120">
      {isLoading ? (
        <LoadingAnimation />
      ) : data?.data ? (
        <DataList data={data.data} items={tournamentDetailItems} />
      ) : (
        <p className="text-secondary">No data available.</p>
      )}
    </Dialog>
  );
};
