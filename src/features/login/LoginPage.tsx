import { Icon } from "@iconify/react";
import { useForm } from "@tanstack/react-form";
import { useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/button/Button";
import { Checkbox } from "@/components/input/Checkbox";
import { Input } from "@/components/input/Input";
import { PasswordInput } from "@/components/input/PasswordInput";
import { useAuth } from "@/services/auth";
import { ApiError } from "@/services/errorHandler";
import FormValidator from "@/components/form/FormValidator";
import { validator } from "@/utils/form";
import type { FormRules } from "@/types/form";

interface LoginFormValues {
  email: string;
  password: string;
  rememberMe: boolean;
}

/**
 * Public login form. Uses `useAuth().login`, which stores the token in cookies; then redirects.
 *
 * Route: `/login` (see `docs/map/routes.md`).
 * Services: `auth`, `errorHandler`.
 */
export function LoginPage() {
  const navigate = useNavigate();
  const { login, isLoginPending, loginError } = useAuth();

  const form = useForm({
    defaultValues: {
      email: "",
      password: "",
      rememberMe: false,
    } as LoginFormValues,
    onSubmit: async ({ value }) => {
      const data = await login({
        email: value.email,
        password: value.password,
      });

      const roles = data.data.user.roles;

      if (roles) {
        navigate({ to: "/" });
      } else {
        navigate({ to: "/login" });
      }
    },
  });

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
          <form
            onSubmit={(e) => {
              e.preventDefault();
              form.handleSubmit();
            }}
            className="space-y-4"
          >
            {loginError && (
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[var(--color-error)]/10 border border-[var(--color-error)]/20 text-sm text-[var(--color-error)]">
                <Icon icon="lucide:alert-circle" className="w-4 h-4 flex-shrink-0" />
                <span>
                  {loginError instanceof ApiError
                    ? loginError.message
                    : "Login failed. Please try again."}
                </span>
              </div>
            )}
            <form.Field
              name="email"
              validators={{
                onChange: (e) => {
                  return validator(e.value, ["required", "invalidEmail"]);
                },
              }}
              children={(field) => {
                return (
                  <FormValidator
                    validationKey={field.state.meta.errors.join(",") as FormRules}
                    fieldAPI={field}
                  >
                    {(errorText) => {
                      return (
                        <Input
                          name={field.name}
                          label="Email"
                          type="email"
                          placeholder="admin@badminton.id"
                          required
                          prefixIcon={<Icon icon="lucide:mail" className="w-5 h-5" />}
                          value={field.state.value}
                          onChange={(e) => field.handleChange(e.target.value)}
                          error={errorText}
                        />
                      );
                    }}
                  </FormValidator>
                );
              }}
            />

            <form.Field
              name="password"
              validators={{
                onChange: (e) => {
                  return validator(e.value, ["required"]);
                },
              }}
              children={(field) => {
                return (
                  <FormValidator
                    fieldAPI={field}
                    validationKey={field.state.meta.errors.join(",") as FormRules}
                  >
                    {(errorText) => {
                      return (
                        <PasswordInput
                          name={field.name}
                          label="Password"
                          placeholder="••••••••"
                          required
                          prefixIcon={<Icon icon="lucide:lock" className="w-5 h-5" />}
                          value={field.state.value}
                          onChange={(e) => field.handleChange(e.target.value)}
                          error={errorText}
                        />
                      );
                    }}
                  </FormValidator>
                );
              }}
            />

            <div className="flex items-center justify-between text-sm">
              <form.Field
                name="rememberMe"
                children={(field) => (
                  <Checkbox
                    id="rememberMe"
                    label="Remember me"
                    checked={field.state.value}
                    onChecked={(value) => field.handleChange(value)}
                  />
                )}
              />
            </div>

            <form.Subscribe
              selector={(state) => [state.canSubmit, state.isSubmitting]}
              children={([canSubmit, isSubmitting]) => (
                <Button
                  type="submit"
                  variant="filled"
                  color="primary"
                  size="large"
                  className="w-full mt-6"
                  disabled={!canSubmit || isLoginPending}
                  isLoading={isSubmitting || isLoginPending}
                  icon={<Icon icon="lucide:log-in" className="w-4 h-4" />}
                >
                  Sign In
                </Button>
              )}
            />
          </form>
        </div>

        {/* Version */}
        <p className="text-center text-xs text-muted mt-6">Version 1.0.0 • Badminton Backoffice</p>
      </div>
    </div>
  );
}
