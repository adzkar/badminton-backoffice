import { Dialog } from "@/components/dialog/Dialog";
import { DataList } from "@/components/dataList/DataList";
import { Chip } from "@/components/chip/Chip";
import { LoadingAnimation } from "@/components/loadingAnimation/LoadingDots";
import { useGetPhase } from "@/services/phases";
import { formatDate } from "@/utils/date";
import type { Phase } from "@/types/phases";
import type { DataListItem } from "@/components/dataList/type";
import { PHASE_TYPE_COLOR } from "./type";
import { INTL_LOCALE, useLocale, useMessages } from "@/i18n/locale";
import { phases } from "@/i18n/messages/phases";

interface DetailPhaseProps {
  isOpen: boolean;
  onClose: () => void;
  id: string;
  tournamentId: string;
}

function phaseDetailItems(t: typeof phases.en, dateLocale: string): DataListItem<Phase>[] {
  const status = (record: Phase) => (record.deleted_at ? t.deleted : t.active);

  return [
    { label: t.details.id, fnDataIndex: (record) => record.id },
    { label: t.columns.name, fnDataIndex: (record) => record.name },
    {
      label: t.form.type,
      fnDataIndex: (record) => record.phase_type,
      render: (record) => (
        <Chip color={PHASE_TYPE_COLOR[record.phase_type] ?? "neutral"}>
          {t.types[record.phase_type] ?? record.phase_type}
        </Chip>
      ),
    },
    { label: t.columns.order, fnDataIndex: (record) => record.sequence },
    { label: t.details.tournamentId, fnDataIndex: (record) => record.tournament_id },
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

export const DetailPhase = (props: DetailPhaseProps) => {
  const { isOpen, onClose, id, tournamentId } = props;

  const t = useMessages(phases);
  const { locale } = useLocale();
  const { data, isLoading } = useGetPhase(tournamentId, id);

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title={t.detailTitle} className="min-w-120">
      {isLoading ? (
        <LoadingAnimation />
      ) : data?.data ? (
        <DataList data={data.data} items={phaseDetailItems(t, INTL_LOCALE[locale])} />
      ) : (
        <p className="text-secondary">{t.details.noData}</p>
      )}
    </Dialog>
  );
};
