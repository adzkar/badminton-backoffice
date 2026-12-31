import { Dialog } from "@/components/dialog/Dialog";
import { LoadingAnimation } from "@/components/loadingAnimation/LoadingDots";
import { Table } from "@/components/table/Table";
import type { TableColumn } from "@/components/table/type";
import { useGetGroup } from "@/services/groups";
import type { GroupMember } from "@/types/groups";
import { formatDate } from "@/utils/date";

interface MemberWithIndex extends GroupMember {
  key: string;
  index: number;
}

const memberColumns: TableColumn<MemberWithIndex>[] = [
  {
    label: "No.",
    fnDataIndex: (item) => item.index + 1,
    render: (record) => <span className="text-secondary text-xs">{record.index + 1}</span>,
    className: "w-12",
  },
  {
    label: "Player 1",
    fnDataIndex: (item) => item.player1.name,
    render: (record) => (
      <div className="flex flex-col wrap-anywhere">
        <span className="text-sm">{record.player1.name}</span>
        <span className="text-secondary text-xs">({record.player1.community})</span>
      </div>
    ),
  },
  {
    label: "Player 2",
    fnDataIndex: (item) => item.player2.name,
    render: (record) => (
      <div className="flex flex-col wrap-anywhere">
        <span className="text-sm">{record.player2.name}</span>
        <span className="text-secondary text-xs">({record.player2.community})</span>
      </div>
    ),
  },
];

interface DetailGroupProps {
  isOpen: boolean;
  onClose: () => void;
  id: string;
  tournamentId: string;
}

export const DetailGroup = (props: DetailGroupProps) => {
  const { isOpen, onClose, id, tournamentId } = props;

  const { data, isLoading } = useGetGroup(tournamentId, id);
  const group = data?.data;

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="Group Details" className="min-w-120">
      {isLoading ? (
        <LoadingAnimation />
      ) : group ? (
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <div className="flex gap-4">
              <span className="text-secondary w-32 flex-shrink-0 text-sm">Name</span>
              <span className="min-w-0 text-sm font-medium wrap-anywhere">{group.name}</span>
            </div>
            <div className="flex gap-4">
              <span className="text-secondary w-32 flex-shrink-0 text-sm">Created At</span>
              <span className="text-sm">{formatDate(group.created_at)}</span>
            </div>
            <div className="flex gap-4">
              <span className="text-secondary w-32 flex-shrink-0 text-sm">Updated At</span>
              <span className="text-sm">{formatDate(group.updated_at)}</span>
            </div>
          </div>

          {group.members.length > 0 && (
            <div>
              <p className="text-sm font-medium mb-2">Members ({group.members.length} pairs)</p>
              <Table
                tableId="group-members"
                columns={memberColumns}
                dataSource={group.members.map((member, index) => ({
                  ...member,
                  key: member.id,
                  index,
                }))}
                size="small"
              />
            </div>
          )}
        </div>
      ) : (
        <p className="text-secondary">No data available.</p>
      )}
    </Dialog>
  );
};
