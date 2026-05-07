import { Icon } from "@iconify/react";

interface HeaderProps {
  onMenuToggle?: () => void;
  breadcrumbs?: { label: string; to?: string }[];
}

export const Header = ({ onMenuToggle, breadcrumbs }: HeaderProps) => {
  return (
    <header className="nav-header fixed top-0 left-0 right-0 z-[var(--z-fixed)] h-[var(--header-height)]">
      <div className="flex items-center justify-between h-full px-4 lg:px-6">
        {/* Left section */}
        <div className="flex items-center gap-4">
          {/* Mobile menu button */}
          <button
            onClick={onMenuToggle}
            className="btn-ghost lg:hidden p-2"
            aria-label="Toggle menu"
          >
            <Icon icon="lucide:menu" className="w-5 h-5" />
          </button>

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
          {/* Search */}
          <div className="hidden md:block relative">
            <Icon
              icon="lucide:search"
              className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--color-text-tertiary)]"
            />
            <input type="text" placeholder="Search..." className="input input-sm w-64 pl-10" />
          </div>

          {/* Notifications */}
          <button className="btn-ghost relative p-2">
            <Icon icon="lucide:bell" className="w-5 h-5" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[var(--color-error)] rounded-full animate-live" />
          </button>

          {/* Settings */}
          <button className="btn-ghost p-2">
            <Icon icon="lucide:settings" className="w-5 h-5" />
          </button>
        </div>
      </div>
    </header>
  );
};
