import { Icon } from "@iconify/react";
import classNames from "classnames";
import { Button } from "@/components/button/Button";

interface HeaderProps {
  onMenuToggle?: () => void;
  breadcrumbs?: { label: string; to?: string }[];
  sidebarCollapsed?: boolean;
}

export const Header = ({ onMenuToggle, breadcrumbs, sidebarCollapsed }: HeaderProps) => {
  return (
    <header
      className={classNames(
        "nav-header fixed top-0 left-0 right-0 z-[var(--z-sticky)] h-[var(--header-height)]",
        "lg:pl-[var(--sidebar-width)]",
        sidebarCollapsed && "lg:pl-[var(--sidebar-collapsed-width)]",
      )}
    >
      <div className="flex items-center justify-between h-full px-4 lg:px-6">
        {/* Left section */}
        <div className="flex items-center gap-4">
          {/* Mobile menu button */}
          <Button
            variant="text"
            color="primary"
            size="small"
            onClick={onMenuToggle}
            className="lg:hidden"
            icon={<Icon icon="lucide:menu" className="w-5 h-5" />}
            aria-label="Toggle menu"
          />

          {/* Breadcrumbs */}
          {breadcrumbs && breadcrumbs.length > 0 && (
            <nav className="hidden md:flex items-center gap-2 text-sm">
              {breadcrumbs.map((crumb, index) => (
                <div key={index} className="flex items-center gap-2">
                  {index > 0 && (
                    <Icon
                      icon="lucide:chevron-right"
                      className="w-4 h-4 text-[var(--color-text-muted)]"
                    />
                  )}
                  {crumb.to ? (
                    <a
                      href={crumb.to}
                      className="text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors duration-fast"
                    >
                      {crumb.label}
                    </a>
                  ) : (
                    <span className="font-medium text-[var(--color-text-primary)]">
                      {crumb.label}
                    </span>
                  )}
                </div>
              ))}
            </nav>
          )}
        </div>

        {/* Right section */}
        <div className="flex items-center gap-2">
          {/* Notifications */}
          <div className="relative">
            <Button
              variant="text"
              color="primary"
              size="small"
              icon={<Icon icon="lucide:bell" className="w-5 h-5" />}
            />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[var(--color-error)] rounded-full animate-live" />
          </div>

          {/* Settings */}
          <Button
            variant="text"
            color="primary"
            size="small"
            icon={<Icon icon="lucide:settings" className="w-5 h-5" />}
          />
        </div>
      </div>
    </header>
  );
};
