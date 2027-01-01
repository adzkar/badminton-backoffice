import { useState, useEffect } from "react";
import { Icon } from "@iconify/react";
import { useLocation, useNavigate } from "@tanstack/react-router";
import classNames from "classnames";
import { Button } from "@/components/button/Button";
import { LoadingAnimation } from "@/components/loadingAnimation/LoadingDots";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
import { TournamentBanner } from "./TournamentBanner";
import { useGetProfile } from "@/services/auth";
import { useActiveTournament } from "@/hooks/useActiveTournament";
import { ROLES } from "@/constants/auth";
import { SelectTournamentDialog } from "@/features/select-tournament/SelectTournamentPage";
import type { Role } from "@/types/auth";
import { useMessages, type Locale } from "@/i18n/locale";
import { LocaleScope } from "@/i18n/LocaleProvider";
import { shell } from "@/i18n/messages/shell";

interface NavItemConfig {
  to: keyof (typeof shell)["en"]["nav"];
  icon: React.ReactNode;
  roles?: Role[];
  group?: keyof (typeof shell)["en"]["groups"];
}

const navigationItems: NavItemConfig[] = [
  // Dashboard
  {
    to: "/",
    icon: <Icon icon="lucide:layout-dashboard" className="w-5 h-5" />,
    roles: [ROLES.SUPERADMIN, ROLES.ADMIN],
  },

  // Setup
  {
    to: "/tournaments",
    icon: <Icon icon="lucide:trophy" className="w-5 h-5" />,
    roles: [ROLES.SUPERADMIN, ROLES.ADMIN],
    group: "Setup",
  },
  {
    to: "/courts",
    icon: <Icon icon="lucide:grid-3x3" className="w-5 h-5" />,
    roles: [ROLES.SUPERADMIN, ROLES.ADMIN],
    group: "Setup",
  },
  {
    to: "/communities",
    icon: <Icon icon="lucide:building" className="w-5 h-5" />,
    group: "Setup",
  },
  {
    to: "/players",
    icon: <Icon icon="lucide:users" className="w-5 h-5" />,
    roles: [ROLES.SUPERADMIN, ROLES.ADMIN],
    group: "Setup",
  },
  {
    to: "/player-pairs",
    icon: <Icon icon="lucide:users-round" className="w-5 h-5" />,
    group: "Setup",
  },
  {
    to: "/phases",
    icon: <Icon icon="lucide:layers" className="w-5 h-5" />,
    roles: [ROLES.SUPERADMIN, ROLES.ADMIN],
    group: "Setup",
  },
  {
    to: "/groups",
    icon: <Icon icon="lucide:layout-grid" className="w-5 h-5" />,
    roles: [ROLES.SUPERADMIN, ROLES.ADMIN],
    group: "Setup",
  },

  // Event day
  {
    to: "/schedule",
    icon: <Icon icon="lucide:calendar" className="w-5 h-5" />,
    roles: [ROLES.SUPERADMIN, ROLES.ADMIN],
    group: "EventDay",
  },
  {
    to: "/matches",
    icon: <Icon icon="lucide:swords" className="w-5 h-5" />,
    roles: [ROLES.SUPERADMIN, ROLES.ADMIN],
    group: "EventDay",
  },
  {
    to: "/group-standings",
    icon: <Icon icon="lucide:bar-chart-2" className="w-5 h-5" />,
    roles: [ROLES.SUPERADMIN, ROLES.ADMIN],
    group: "EventDay",
  },
  {
    to: "/second-place-rankings",
    icon: <Icon icon="lucide:medal" className="w-5 h-5" />,
    roles: [ROLES.SUPERADMIN, ROLES.ADMIN],
    group: "EventDay",
  },

  // Money
  {
    to: "/prize-configs",
    icon: <Icon icon="lucide:banknote" className="w-5 h-5" />,
    roles: [ROLES.SUPERADMIN, ROLES.ADMIN],
    group: "Money",
  },
  {
    to: "/prize-ranks",
    icon: <Icon icon="lucide:award" className="w-5 h-5" />,
    roles: [ROLES.SUPERADMIN, ROLES.ADMIN],
    group: "Money",
  },
  {
    to: "/transactions",
    icon: <Icon icon="lucide:receipt" className="w-5 h-5" />,
    roles: [ROLES.SUPERADMIN, ROLES.ADMIN],
    group: "Money",
  },
  {
    to: "/billing",
    icon: <Icon icon="lucide:wallet" className="w-5 h-5" />,
    roles: [ROLES.SUPERADMIN, ROLES.ADMIN],
    group: "Money",
  },

  // Admin
  {
    to: "/users",
    icon: <Icon icon="lucide:user-cog" className="w-5 h-5" />,
    roles: [ROLES.SUPERADMIN],
    group: "Admin",
  },
];

// Screens whose content is translated, matched as the path or its child paths (`/rounds/$phaseId`).
// Every other page stays English and is marked as such.
const localizedPaths = [
  "/matches",
  "/phases",
  "/prize-configs",
  "/rounds",
  "/schedule",
  "/tournaments",
];

function isLocalizedPath(pathname: string) {
  return localizedPaths.some((path) => pathname === path || pathname.startsWith(`${path}/`));
}

const tournamentSwitchDetailParents: Array<
  [RegExp, "/phases" | "/billing/players" | "/billing/communities"]
> = [
  [/^\/rounds\/[^/]+\/?$/, "/phases"],
  [/^\/billing\/players\/[^/]+\/?$/, "/billing/players"],
  [/^\/billing\/communities\/[^/]+\/?$/, "/billing/communities"],
];

function tournamentSwitchParentFor(pathname: string) {
  return tournamentSwitchDetailParents.find(([pattern]) => pattern.test(pathname))?.[1];
}

interface DashboardLayoutProps {
  children: React.ReactNode;
}

/**
 * App shell for every authenticated page (mounted by `routes/_authenticated/route.tsx`):
 * header, sidebar, mobile drawer, active-tournament banner and gate (opens the tournament
 * selector when none is chosen). On a tournament switch it redirects param-scoped detail
 * routes to their parent list, clears match and schedule search state, and remounts the page.
 * The `navigationItems` config at the top of this file defines the sidebar; its `roles` only
 * hide menu entries and are not access control.
 */
export const DashboardLayout = ({ children }: DashboardLayoutProps) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [showTournamentDialog, setShowTournamentDialog] = useState(false);
  const { data: profileData } = useGetProfile();
  const userRoles = profileData?.data?.roles ?? [];
  const { pathname } = useLocation();
  const t = useMessages(shell);
  const contentLocale: Locale | undefined = isLocalizedPath(pathname) ? undefined : "en";
  const navigate = useNavigate();
  const activeTournamentId = useActiveTournament();
  // Remounting the page on a switch drops tournament-scoped local state (selected phase, dialogs).
  const [pageKey, setPageKey] = useState(activeTournamentId);
  const isSwitchingTournament = pageKey !== activeTournamentId;

  useEffect(() => {
    if (pageKey === activeTournamentId) return;

    const detailParent = tournamentSwitchParentFor(pathname);
    let navigation: Promise<void>;
    if (detailParent) {
      navigation = navigate({ to: detailParent, replace: true });
    } else {
      // Clear the previous tournament's match and schedule search state before remounting.
      navigation = navigate({
        to: ".",
        search: (prev: Record<string, unknown>) => ({
          ...prev,
          phase: undefined,
          createMatch: undefined,
        }),
        replace: true,
      });
    }

    navigation.finally(() => setPageKey(activeTournamentId));
  }, [activeTournamentId, pageKey, navigate, pathname]);

  // Close the mobile drawer after navigating
  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  // Check if user needs to select a tournament
  useEffect(() => {
    const isAuthorized = userRoles.includes(ROLES.ADMIN) || userRoles.includes(ROLES.SUPERADMIN);

    // Show dialog for admin users who don't have a tournament selected
    if (isAuthorized && !activeTournamentId) {
      setShowTournamentDialog(true);
    }
  }, [userRoles, activeTournamentId]);

  const visibleNavItems = navigationItems
    .filter((item) => !item.roles || item.roles.some((role) => userRoles.includes(role)))
    .map((item) => ({ ...item, label: t.nav[item.to] }));

  return (
    <div className="min-h-screen bg-[var(--color-bg-primary)]">
      {/* Header */}
      <Header
        onMenuToggle={() => setSidebarOpen(!sidebarOpen)}
        sidebarCollapsed={sidebarCollapsed}
      />

      {/* Sidebar - Desktop */}
      <div className="hidden lg:block">
        <Sidebar items={visibleNavItems} collapsed={sidebarCollapsed} />
      </div>

      {/* Sidebar - Mobile Drawer */}
      <div
        className={classNames(
          "lg:hidden fixed inset-0 z-[var(--z-modal-backdrop)] transition-opacity duration-normal",
          sidebarOpen ? "opacity-100" : "opacity-0 pointer-events-none",
        )}
      >
        <div
          className="absolute inset-0 bg-black/50 backdrop-blur-sm"
          onClick={() => setSidebarOpen(false)}
        />
        <div
          className={classNames(
            "absolute left-0 top-0 bottom-0 w-[var(--sidebar-width)]",
            "transition-transform duration-normal ease-out",
            sidebarOpen ? "translate-x-0" : "-translate-x-full",
          )}
        >
          <Sidebar items={visibleNavItems} onNavItemClick={() => setSidebarOpen(false)} />
        </div>
      </div>

      {/* Main Content */}
      <main
        className={classNames(
          "pt-[var(--header-height)] min-h-screen",
          "transition-all duration-normal ease-out",
          "lg:ml-[var(--sidebar-width)]",
          sidebarCollapsed && "lg:ml-[var(--sidebar-collapsed-width)]",
        )}
      >
        <div className="page-container pb-0!">
          <TournamentBanner onSwitch={() => setShowTournamentDialog(true)} />
        </div>
        <LocaleScope locale={contentLocale}>
          <div
            key={pageKey}
            lang={contentLocale}
            className="page-container py-6 animate-shuttle-up"
          >
            {isSwitchingTournament ? (
              <div className="flex justify-center py-20">
                <LoadingAnimation />
              </div>
            ) : (
              children
            )}
          </div>
        </LocaleScope>
      </main>

      {/* Collapse button - Desktop only */}
      <div
        className={classNames(
          "hidden lg:block fixed bottom-6 z-[var(--z-sticky)]",
          "transition-all duration-fast",
          sidebarCollapsed
            ? "left-[calc(var(--sidebar-collapsed-width)+1rem)]"
            : "left-[calc(var(--sidebar-width)+1rem)]",
        )}
      >
        <Button
          variant="outlined"
          color="primary"
          size="small"
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          className="!w-8 !h-8 !p-0 !rounded-full"
          icon={
            <Icon
              icon={sidebarCollapsed ? "lucide:chevron-right" : "lucide:chevron-left"}
              className="w-4 h-4"
            />
          }
          aria-label={sidebarCollapsed ? t.expandSidebar : t.collapseSidebar}
        />
      </div>

      {/* Tournament Selection Dialog */}
      <SelectTournamentDialog
        isOpen={showTournamentDialog}
        onClose={() => setShowTournamentDialog(false)}
      />
    </div>
  );
};
