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
import { INTL_LOCALE, useLocale, useMessages } from "@/i18n/locale";
import { tournaments } from "@/i18n/messages/tournaments";

interface DetailTournamentProps {
  isOpen: boolean;
  onClose: () => void;
  id: string;
}

function tournamentDetailItems(
  t: typeof tournaments.en,
  dateLocale: string,
): DataListItem<Tournament>[] {
  return [
    { label: t.fields.name, fnDataIndex: (record) => record.name },
    {
      label: t.fields.status,
      fnDataIndex: (record) => record.status,
      render: (record) => (
        <Chip color={STATUS_CONFIG[record.status].color}>{t.statuses[record.status]}</Chip>
      ),
    },
    {
      label: t.fields.startDate,
      fnDataIndex: (record) => record.started_at ?? "-",
      render: (record) => formatDate(record.started_at, dateLocale),
    },
    {
      label: t.fields.endDate,
      fnDataIndex: (record) => record.ended_at ?? "-",
      render: (record) => formatDate(record.ended_at, dateLocale),
    },
    {
      label: t.fields.registrationFee,
      fnDataIndex: (record) => record.registration_fee,
      render: (record) => formatCurrency(record.registration_fee),
    },
    {
      label: t.fields.shuttleDeposit,
      fnDataIndex: (record) => record.shuttle_deposit,
      render: (record) => formatCurrency(record.shuttle_deposit),
    },
    {
      label: t.fields.shuttlePrice,
      fnDataIndex: (record) => record.shuttle_price,
      render: (record) => formatCurrency(record.shuttle_price),
    },
    {
      label: t.fields.createdAt,
      fnDataIndex: (record) => record.created_at,
      render: (record) => formatDate(record.created_at, dateLocale),
    },
    {
      label: t.fields.updatedAt,
      fnDataIndex: (record) => record.updated_at,
      render: (record) => formatDate(record.updated_at, dateLocale),
    },
  ];
}

export const DetailTournament = (props: DetailTournamentProps) => {
  const { isOpen, onClose, id } = props;

  const t = useMessages(tournaments);
  const { locale } = useLocale();
  const { data, isLoading } = useGetTournament(id);

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title={t.detailTitle} className="min-w-120">
      {isLoading ? (
        <LoadingAnimation />
      ) : data?.data ? (
        <DataList data={data.data} items={tournamentDetailItems(t, INTL_LOCALE[locale])} />
      ) : (
        <p className="text-secondary">{t.noData}</p>
      )}
    </Dialog>
  );
};
