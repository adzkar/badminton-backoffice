import { Link, useLocation } from "@tanstack/react-router";
import classNames from "classnames";

interface NavItem {
  to: string;
  label: string;
  icon: React.ReactNode;
}

interface SidebarProps {
  items: NavItem[];
  collapsed?: boolean;
}

export const Sidebar = ({ items, collapsed = false }: SidebarProps) => {
  const location = useLocation();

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
      <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
        {items.map((item) => {
          const isActive = location.pathname === item.to;

          return (
            <Link
              key={item.to}
              to={item.to}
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
            </Link>
          );
        })}
      </nav>

      {/* Bottom section */}
      <div
        className={classNames("border-t border-[var(--color-border)]", collapsed ? "p-2" : "p-3")}
      >
        <div
          className={classNames(
            "flex items-center rounded-lg",
            "bg-[var(--color-bg-tertiary)] border border-[var(--color-border)]",
            collapsed ? "justify-center p-1.5" : "gap-3 px-3 py-2",
          )}
        >
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[var(--color-accent)] to-[var(--color-accent-dim)] flex-shrink-0" />
          {!collapsed && (
            <div className="min-w-0">
              <p className="text-sm font-medium text-[var(--color-text-primary)] truncate">
                Admin User
              </p>
              <p className="text-xs text-[var(--color-text-tertiary)] truncate">
                admin@badminton.id
              </p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};
