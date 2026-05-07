import { createFileRoute } from "@tanstack/react-router";
import { Icon } from "@iconify/react";

export const Route = createFileRoute("/login")({
  component: LoginPage,
});

export function LoginPage() {
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
  };

  return (
    <div className="min-h-screen bg-[var(--color-bg-primary)] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 -left-20 w-96 h-96 bg-[var(--color-accent)]/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-[var(--color-accent)]/5 rounded-full blur-3xl" />
        {/* Court line pattern */}
        <div className="absolute top-0 left-1/4 w-px h-full bg-gradient-to-b from-transparent via-[var(--color-accent)]/10 to-transparent" />
        <div className="absolute top-0 right-1/4 w-px h-full bg-gradient-to-b from-transparent via-[var(--color-accent)]/10 to-transparent" />
      </div>

      {/* Login Card */}
      <div className="w-full max-w-md animate-scale-in">
        <div className="card card-featured card-loose">
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-[var(--color-accent)] flex items-center justify-center mb-4 shadow-accent">
              <Icon icon="lucide:circle-dot" className="w-8 h-8 text-[var(--color-bg-primary)]" />
            </div>
            <h1 className="font-display text-3xl">Badminton</h1>
            <p className="text-secondary mt-1">Backoffice System</p>
          </div>

          {/* Form */}
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="label text-xs uppercase tracking-wider text-tertiary mb-2 block">
                Email
              </label>
              <div className="relative">
                <Icon
                  icon="lucide:mail"
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--color-text-tertiary)]"
                />
                <input
                  type="email"
                  placeholder="admin@badminton.id"
                  className="input with-icon"
                  required
                />
              </div>
            </div>

            <div>
              <label className="label text-xs uppercase tracking-wider text-tertiary mb-2 block">
                Password
              </label>
              <div className="relative">
                <Icon
                  icon="lucide:lock"
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--color-text-tertiary)]"
                />
                <input
                  type="password"
                  placeholder="••••••••"
                  className="input with-icon"
                  required
                />
              </div>
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  className="rounded border-[var(--color-border)] bg-[var(--color-bg-tertiary)]"
                />
                <span className="text-secondary">Remember me</span>
              </label>
              <a
                href="#"
                className="text-[var(--color-accent)] hover:text-[var(--color-accent-hover)] transition-colors"
              >
                Forgot password?
              </a>
            </div>

            <button type="submit" className="btn btn-primary w-full mt-6">
              <Icon icon="lucide:log-in" className="w-4 h-4" />
              Sign In
            </button>
          </form>

          {/* Footer */}
          <div className="mt-8 pt-6 border-t border-[var(--color-border)] text-center">
            <p className="text-sm text-tertiary">
              Don't have an account?{" "}
              <a
                href="#"
                className="text-[var(--color-accent)] hover:text-[var(--color-accent-hover)] transition-colors"
              >
                Contact admin
              </a>
            </p>
          </div>
        </div>

        {/* Version */}
        <p className="text-center text-xs text-muted mt-6">Version 1.0.0 • Badminton Backoffice</p>
      </div>
    </div>
  );
}
