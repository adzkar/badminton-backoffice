import { toUrls } from "./urlBuilder";

export const authEndpoints = toUrls({
  login: "/auth/login",
  register: "/auth/register",
  logout: "/auth/logout",
  profile: "/auth/profile",
});
