import { Dialog } from "@/components/dialog/Dialog";
import { DataList } from "@/components/dataList/DataList";
import { LoadingAnimation } from "@/components/loadingAnimation/LoadingDots";
import { useGetCommunity } from "@/services/communities";
import { formatDate } from "@/utils/date";
import type { Community } from "@/types/communities";
import type { DataListItem } from "@/components/dataList/type";

interface DetailCommunityProps {
  isOpen: boolean;
  onClose: () => void;
  id: string;
  tournamentId: string;
}

const communityDetailItems: DataListItem<Community>[] = [
  {
    label: "Name",
    fnDataIndex: (record) => record.name,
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

export const DetailCommunity = (props: DetailCommunityProps) => {
  const { isOpen, onClose, id, tournamentId } = props;

  const { data, isLoading } = useGetCommunity(tournamentId, id);

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="Community Details" className="min-w-120">
      {isLoading ? (
        <LoadingAnimation />
      ) : data?.data ? (
        <DataList data={data.data} items={communityDetailItems} />
      ) : (
        <p className="text-secondary">No data available.</p>
      )}
    </Dialog>
  );
};
