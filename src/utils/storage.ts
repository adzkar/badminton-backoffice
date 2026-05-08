export enum StorageKey {
  AuthToken = "at",
  UserId = "ui",
  UserName = "un",
  UserEmail = "ue",
  UserRoles = "ur",
  ActiveTournamentId = "atid",
  ActiveTournamentName = "atn",
}

const getCookieOptions = (days: number = 7): string => {
  const expires = new Date();
  expires.setTime(expires.getTime() + days * 24 * 60 * 60 * 1000);
  return `expires=${expires.toUTCString()};path=/;SameSite=Strict`;
};

export const storage = {
  set: (key: StorageKey, value: string, days?: number): void => {
    document.cookie = `${key}=${encodeURIComponent(value)};${getCookieOptions(days)}`;
  },

  get: (key: StorageKey): string | null => {
    const match = document.cookie.match(new RegExp(`(^| )${key}=([^;]+)`));
    return match ? decodeURIComponent(match[2]) : null;
  },

  remove: (key: StorageKey): void => {
    document.cookie = `${key}=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/;SameSite=Strict`;
  },

  clearAuth: (): void => {
    storage.remove(StorageKey.AuthToken);
    storage.remove(StorageKey.UserId);
    storage.remove(StorageKey.UserName);
    storage.remove(StorageKey.UserEmail);
    storage.remove(StorageKey.UserRoles);
    storage.remove(StorageKey.ActiveTournamentId);
    storage.remove(StorageKey.ActiveTournamentName);
  },
};
