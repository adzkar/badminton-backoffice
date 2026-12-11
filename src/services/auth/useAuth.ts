import { useGetProfile } from "./useGetProfile";
import { useLogin } from "./useLogin";
import { useLogout } from "./useLogout";

/**
 * Composite auth hook: profile query plus login and logout mutations.
 * Only `LoginPage` uses it today.
 */
export const useAuth = () => {
  const { data: user, isLoading, error } = useGetProfile();
  const loginMutation = useLogin();
  const logoutMutation = useLogout();

  return {
    user,
    isLoading,
    error,
    isAuthenticated: !!user && !error,
    login: loginMutation.mutateAsync,
    logout: logoutMutation.mutateAsync,
    isLoginPending: loginMutation.isPending,
    isLogoutPending: logoutMutation.isPending,
    loginError: loginMutation.error,
  };
};
