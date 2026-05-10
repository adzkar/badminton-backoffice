import type { TableColumn } from "@/components/table/type";
import type { GroupMember } from "@/types/groups";

interface MemberWithIndex extends GroupMember {
  key: string;
  index: number;
}

export const memberColumns: TableColumn<MemberWithIndex>[] = [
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
      <div className="flex flex-col">
        <span className="text-sm">{record.player1.name}</span>
        <span className="text-secondary text-xs">({record.player1.community})</span>
      </div>
    ),
  },
  {
    label: "Player 2",
    fnDataIndex: (item) => item.player2.name,
    render: (record) => (
      <div className="flex flex-col">
        <span className="text-sm">{record.player2.name}</span>
        <span className="text-secondary text-xs">({record.player2.community})</span>
      </div>
    ),
  },
];
