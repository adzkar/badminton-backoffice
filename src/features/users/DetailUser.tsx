import { Dialog } from "@/components/dialog/Dialog";
import { Chip } from "@/components/chip/Chip";
import { DataList } from "@/components/dataList/DataList";
import { LoadingAnimation } from "@/components/loadingAnimation/LoadingDots";
import { useGetUser } from "@/services/users";
import { useGetTournaments } from "@/services/tournaments";
import { formatDate } from "@/utils/date";
import { getRoleColor, formatRole } from "./utils";
import { useMemo } from "react";
import type { User } from "@/types/users";
import type { DataListItem } from "@/components/dataList/type";

interface DetailUserProps {
  isOpen: boolean;
  onClose: () => void;
  id: string;
}

const userDetailItems = (tournamentMap: Map<string, string>): DataListItem<User>[] => [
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
    render: (record) => (
      <div className="flex gap-1 flex-wrap">
        {record.roles.map((role, index) => (
          <Chip key={index} color={getRoleColor(role)} size="sm">
            {formatRole(role)}
          </Chip>
        ))}
      </div>
    ),
  },
  {
    label: "Tournaments",
    render: (record) => {
      if (record.tournament_ids.length === 0) {
        return <span className="text-secondary">No tournaments</span>;
      }
      return (
        <div className="flex gap-1 flex-wrap">
          {record.tournament_ids.map((id) => (
            <Chip key={id} color="accent" size="sm">
              {tournamentMap.get(id) ?? id}
            </Chip>
          ))}
        </div>
      );
    },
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
  const { data: tournamentsData } = useGetTournaments({ all: true });

  const tournamentMap = useMemo(() => {
    const map = new Map<string, string>();
    tournamentsData?.data.items.forEach((t) => {
      map.set(t.id, t.name);
    });
    return map;
  }, [tournamentsData]);

  const items = useMemo(() => userDetailItems(tournamentMap), [tournamentMap]);

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="User Details" className="min-w-120">
      {isLoading ? (
        <LoadingAnimation />
      ) : data?.data ? (
        <DataList data={data.data} items={items} />
      ) : (
        <p className="text-secondary">No data available.</p>
      )}
    </Dialog>
  );
};
