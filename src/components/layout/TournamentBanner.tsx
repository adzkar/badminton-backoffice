import { Icon } from "@iconify/react";
import { Button } from "@/components/button/Button";
import { ROLES } from "@/constants/auth";
import { useActiveTournament, useActiveTournamentName } from "@/hooks/useActiveTournament";
import { useSetupProgress } from "@/hooks/useSetupProgress";
import { useMessages } from "@/i18n/locale";
import { shell } from "@/i18n/messages/shell";
import { useGetProfile } from "@/services/auth";

/**
 * Slim, non-sticky strip above every authenticated page naming the active tournament, with a
 * switch action for admins and superadmins (viewers cannot list tournaments). Admins and
 * superadmins also see setup progress while it is incomplete; it is hidden once complete or
 * while any count is unknown. Mounted only by `DashboardLayout`, outside the page's
 * `LocaleScope`, so it follows the chosen language.
 */
export function TournamentBanner({ onSwitch }: { onSwitch: () => void }) {
  const t = useMessages(shell).banner;
  const tournamentId = useActiveTournament();
  const name = useActiveTournamentName();
  const { data: profile } = useGetProfile();
  const roles = profile?.data.roles ?? [];
  const canManageTournaments = roles.includes(ROLES.ADMIN) || roles.includes(ROLES.SUPERADMIN);
  // The setup lists are admin only, so viewers request nothing.
  const { steps, doneCount } = useSetupProgress(canManageTournaments ? tournamentId : "");
  const showProgress = doneCount !== undefined && doneCount < steps.length;
  const displayName = tournamentId ? name || t.selected : t.none;

  return (
    <section
      aria-label={t.label}
      className="flex items-center gap-3 rounded-lg border border-[var(--color-accent)]/30 bg-[var(--color-accent)]/10 px-3 py-2"
    >
      <Icon
        icon="ri:trophy-line"
        className="w-5 h-5 shrink-0 text-[var(--color-accent)] max-sm:hidden"
      />
      <p className="min-w-0 flex-1 text-sm">
        {/* Clamped to stay slim; the full name is in `title`. */}
        <span className="line-clamp-2 font-medium wrap-anywhere" title={name || undefined}>
          {displayName}
        </span>
        {showProgress && (
          <span className="block text-secondary">{t.progress(doneCount, steps.length)}</span>
        )}
      </p>
      {canManageTournaments && (
        <Button
          variant="outlined"
          size="small"
          className="shrink-0"
          onClick={onSwitch}
          aria-label={tournamentId ? t.switchLabel : undefined}
        >
          {tournamentId ? t.switch : t.select}
        </Button>
      )}
    </section>
  );
}
