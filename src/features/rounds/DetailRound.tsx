import { Dialog } from "@/components/dialog/Dialog";
import { DataList } from "@/components/dataList/DataList";
import { LoadingAnimation } from "@/components/loadingAnimation/LoadingDots";
import { useGetRound } from "@/services/rounds";
import { formatDate } from "@/utils/date";
import type { Round } from "@/types/rounds";
import type { DataListItem } from "@/components/dataList/type";
import { INTL_LOCALE, useLocale, useMessages } from "@/i18n/locale";
import { rounds } from "@/i18n/messages/rounds";

interface DetailRoundProps {
  isOpen: boolean;
  onClose: () => void;
  id: string;
  phaseId: string;
}

function roundDetailItems(t: typeof rounds.en, dateLocale: string): DataListItem<Round>[] {
  const status = (record: Round) => (record.deleted_at ? t.deleted : t.active);

  return [
    { label: t.details.id, fnDataIndex: (record) => record.id },
    { label: t.columns.name, fnDataIndex: (record) => record.name },
    { label: t.columns.order, fnDataIndex: (record) => record.sequence },
    { label: t.details.phase, fnDataIndex: (record) => record.phase.name },
    {
      label: t.columns.status,
      fnDataIndex: status,
      render: (record) => (
        <span className={record.deleted_at ? "text-error" : "text-success"}>{status(record)}</span>
      ),
    },
    {
      label: t.details.createdAt,
      fnDataIndex: (record) => record.created_at,
      render: (record) => formatDate(record.created_at, dateLocale),
    },
    {
      label: t.details.updatedAt,
      fnDataIndex: (record) => record.updated_at,
      render: (record) => formatDate(record.updated_at, dateLocale),
    },
    {
      label: t.details.deletedAt,
      fnDataIndex: (record) => record.deleted_at ?? "-",
      render: (record) => (record.deleted_at ? formatDate(record.deleted_at, dateLocale) : "-"),
    },
  ];
}

export const DetailRound = (props: DetailRoundProps) => {
  const { isOpen, onClose, id, phaseId } = props;

  const t = useMessages(rounds);
  const { locale } = useLocale();
  const { data, isLoading } = useGetRound(phaseId, id);

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title={t.detailTitle} className="min-w-120">
      {isLoading ? (
        <LoadingAnimation />
      ) : data?.data ? (
        <DataList data={data.data} items={roundDetailItems(t, INTL_LOCALE[locale])} />
      ) : (
        <p className="text-secondary">{t.details.noData}</p>
      )}
    </Dialog>
  );
};
