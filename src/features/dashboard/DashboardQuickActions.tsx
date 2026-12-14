import { useState } from "react";
import { Icon } from "@iconify/react";
import { useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/button/Button";
import { ROLES } from "@/constants/auth";
import { CreatePlayer } from "@/features/players/CreatePlayer";
import { CreateTournament } from "@/features/tournaments/CreateTournament";
import { useActiveTournament } from "@/hooks/useActiveTournament";
import { useGetProfile } from "@/services/auth";

export function DashboardQuickActions() {
  const [openForm, setOpenForm] = useState<"tournament" | "player" | null>(null);
  const navigate = useNavigate({ from: "/" });
  const tournamentId = useActiveTournament();
  const { data: profile } = useGetProfile();
  const roles = profile?.data.roles ?? [];
  const canCreateTournament = roles.includes(ROLES.SUPERADMIN);
  const canManageTournament =
    !!tournamentId && (canCreateTournament || roles.includes(ROLES.ADMIN));
  const closeForm = () => setOpenForm(null);

  if (!canCreateTournament && !canManageTournament) return null;

  return (
    <>
      <h2 className="text-xl font-semibold">Quick Actions</h2>

      <div className="card card-featured space-y-3 p-6">
        {canCreateTournament && (
          <Button
            className="w-full justify-start"
            icon={<Icon icon="lucide:plus-circle" className="w-5 h-5" />}
            onClick={() => setOpenForm("tournament")}
          >
            New Tournament
          </Button>
        )}
        {canManageTournament && (
          <>
            <Button
              className="w-full justify-start"
              icon={<Icon icon="lucide:user-plus" className="w-5 h-5" />}
              onClick={() => setOpenForm("player")}
            >
              Add Player
            </Button>
            <Button
              className="w-full justify-start"
              icon={<Icon icon="lucide:calendar-plus" className="w-5 h-5" />}
              onClick={() => void navigate({ to: "/matches", search: { createMatch: true } })}
            >
              New Match
            </Button>
          </>
        )}
      </div>
      {canCreateTournament && openForm === "tournament" && (
        <CreateTournament isOpen onClose={closeForm} />
      )}
      {canManageTournament && openForm === "player" && (
        <CreatePlayer isOpen onClose={closeForm} tournamentId={tournamentId} />
      )}
    </>
  );
}
