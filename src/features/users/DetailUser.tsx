import { Dialog } from "@/components/dialog/Dialog";
import { DataList } from "@/components/dataList/DataList";
import { LoadingAnimation } from "@/components/loadingAnimation/LoadingDots";
import { useGetUser } from "@/services/users";
import { formatDate } from "@/utils/date";
import type { User } from "@/types/users";
import type { DataListItem } from "@/components/dataList/type";

interface DetailUserProps {
  isOpen: boolean;
  onClose: () => void;
  id: string;
}

const userDetailItems: DataListItem<User>[] = [
  {
    label: "Name",
    fnDataIndex: (record) => record.name,
  },
  {
    label: "Email",
    fnDataIndex: (record) => record.email,
  },
  {
    label: "Roles",
    fnDataIndex: (record) => record.roles,
    render: (record) => (
      <div className="flex gap-1 flex-wrap">
        {record.roles.map((role, index) => (
          <span key={index} className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-md">
            {role}
          </span>
        ))}
      </div>
    ),
  },
  {
    label: "Tournaments",
    fnDataIndex: (record) => record.tournament_ids,
    render: (record) => (
      <span className="text-secondary">
        {record.tournament_ids.length} tournament{record.tournament_ids.length !== 1 ? "s" : ""}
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
];

export const DetailUser = (props: DetailUserProps) => {
  const { isOpen, onClose, id } = props;

  const { data, isLoading } = useGetUser(id);

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="User Details" className="min-w-120">
      {isLoading ? (
        <LoadingAnimation />
      ) : data?.data ? (
        <DataList data={data.data} items={userDetailItems} />
      ) : (
        <p className="text-secondary">No data available.</p>
      )}
    </Dialog>
  );
};
