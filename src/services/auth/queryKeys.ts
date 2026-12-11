export const queryKeys = {
  getProfile: () => ["auth", "profile"] as const,
  login: () => ["auth", "login"] as const,
  logout: () => ["auth", "logout"] as const,
};
