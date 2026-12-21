import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import classNames from "classnames";
import { Icon } from "@iconify/react";
import { Skeleton } from "@/components/loadingAnimation/Skeleton";
import { Popover } from "@/components/popover/Popover";
import { useGetProfile, useLogout } from "@/services/auth";
import { getInitials } from "@/utils/string";
import { useMessages } from "@/i18n/locale";
import { shell } from "@/i18n/messages/shell";

interface NavItem {
  to: string;
  label: string;
  icon: React.ReactNode;
  group?: keyof (typeof shell)["en"]["groups"];
}

interface SidebarProps {
  items: NavItem[];
  collapsed?: boolean;
  onNavItemClick?: () => void;
}

export const Sidebar = ({ items, collapsed = false, onNavItemClick }: SidebarProps) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { data: profileData, isLoading: isProfileLoading } = useGetProfile();
  const profile = profileData?.data;
  const logout = useLogout();
  const t = useMessages(shell);

  return (
    <aside
      className={classNames(
        "nav-sidebar fixed left-0 top-0 bottom-0 z-[var(--z-fixed)]",
        "flex flex-col transition-all duration-normal ease-out",
        collapsed ? "w-[var(--sidebar-collapsed-width)]" : "w-[var(--sidebar-width)]",
      )}
    >
      {/* Logo area */}
      <div className="flex items-center gap-3 px-4 h-16">
        <div className="w-8 h-8 rounded-lg bg-[var(--color-accent)] flex items-center justify-center flex-shrink-0">
          <svg
            className="w-5 h-5 text-[var(--color-bg-primary)]"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle cx="12" cy="12" r="10" />
            <path d="M12 2v20" />
            <path d="M2 12h20" />
          </svg>
        </div>
        {!collapsed && (
          <span className="font-display text-xl text-[var(--color-text-primary)]">Badminton</span>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 px-3 overflow-y-auto">
        {items.reduce<React.ReactNode[]>((acc, item, index) => {
          const isActive = location.pathname === item.to;
          const prevItem = items[index - 1];
          const isNewGroup = item.group && prevItem?.group !== item.group;

          if (isNewGroup && !collapsed) {
            acc.push(
              <div
                key={`group-${item.group}`}
                className="mt-4 mb-2 px-3 text-xs font-medium text-[var(--color-text-tertiary)] uppercase tracking-wider"
              >
                {t.groups[item.group!]}
              </div>,
            );
          }

          acc.push(
            <Link
              key={item.to}
              to={item.to}
              onClick={onNavItemClick}
              className={classNames("nav-item group", isActive && "active")}
              title={collapsed ? item.label : undefined}
            >
              <span
                className={classNames(
                  "flex-shrink-0 transition-colors duration-fast",
                  isActive
                    ? "text-[var(--color-accent)]"
                    : "text-[var(--color-text-tertiary)] group-hover:text-[var(--color-text-secondary)]",
                )}
              >
                {item.icon}
              </span>
              {!collapsed && <span className="truncate">{item.label}</span>}
            </Link>,
          );

          return acc;
        }, [])}
      </nav>

      {/* Bottom section */}
      <div
        className={classNames("border-t border-[var(--color-border)]", collapsed ? "p-2" : "p-3")}
      >
        <Popover
          id="profile-menu"
          position={collapsed ? "right" : "top-right"}
          triggerClassName="w-full"
          trigger={
            <div
              className={classNames(
                "flex items-center rounded-lg cursor-pointer w-full",
                "bg-[var(--color-bg-tertiary)] border border-[var(--color-border)]",
                "hover:bg-[var(--color-bg-secondary)] transition-colors",
                collapsed ? "justify-center p-1.5" : "gap-3 px-3 py-2",
              )}
            >
              {isProfileLoading ? (
                <Skeleton className="w-8 h-8 rounded-full flex-shrink-0" />
              ) : (
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[var(--color-accent)] to-[var(--color-accent-dim)] flex-shrink-0 flex items-center justify-center">
                  <span className="text-xs font-semibold text-[var(--color-bg-primary)] leading-none">
                    {profile?.name ? getInitials(profile.name) : "?"}
                  </span>
                </div>
              )}
              {!collapsed && (
                <div className="min-w-0 flex-1">
                  {isProfileLoading ? (
                    <>
                      <Skeleton className="h-3.5 w-24 mb-1" />
                      <Skeleton className="h-3 w-32" />
                    </>
                  ) : (
                    <>
                      <p className="text-sm font-medium text-[var(--color-text-primary)] truncate">
                        {profile?.name ?? "—"}
                      </p>
                      <p className="text-xs text-[var(--color-text-tertiary)] truncate">
                        {profile?.email ?? "—"}
                      </p>
                    </>
                  )}
                </div>
              )}
            </div>
          }
        >
          <button
            type="button"
            disabled={logout.isPending}
            onClick={() => {
              logout.mutate(undefined, {
                onSuccess: () => {
                  navigate({ to: "/login" });
                },
              });
            }}
            className={classNames(
              "w-full flex items-center gap-2 px-3 py-2 text-sm cursor-pointer",
              "text-[var(--color-text-secondary)] enabled:hover:text-[var(--color-error)]",
              "enabled:hover:bg-[var(--color-error)]/5 rounded-md transition-colors",
              "disabled:cursor-not-allowed disabled:opacity-60",
            )}
          >
            <Icon
              icon={logout.isPending ? "ri:loader-4-line" : "ri:logout-box-r-line"}
              className={classNames("w-4 h-4 flex-shrink-0", logout.isPending && "animate-spin")}
            />
            <span>{t.logout}</span>
          </button>
        </Popover>
      </div>
    </aside>
  );
};
