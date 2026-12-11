import { toUrls } from "./urlBuilder";

// Auth endpoints
export const authEndpoints = toUrls({
  login: "/auth/login",
  logout: "/auth/logout",
  profile: "/auth/profile",
});

// Users endpoints
export const userEndpoints = toUrls({
  list: "/users",
  create: "/users",
  getById: (id: string) => `/users/${id}`,
  update: (id: string) => `/users/${id}`,
  delete: (id: string) => `/users/${id}`,
  restore: (id: string) => `/users/${id}/restore`,
});

// Roles endpoints
export const roleEndpoints = toUrls({
  list: "/roles",
});

// Transaction Types endpoints
export const transactionTypeEndpoints = toUrls({
  list: "/transaction-types",
  getById: (id: string) => `/transaction-types/${id}`,
});

// Tournaments endpoints
export const tournamentEndpoints = toUrls({
  list: "/tournaments",
  create: "/tournaments",
  getById: (id: string) => `/tournaments/${id}`,
  update: (id: string) => `/tournaments/${id}`,
  delete: (id: string) => `/tournaments/${id}`,
  restore: (id: string) => `/tournaments/${id}/restore`,
});

// Communities endpoints (nested under tournaments)
export const communityEndpoints = toUrls({
  list: (tournamentId: string) => `/tournaments/${tournamentId}/communities`,
  create: (tournamentId: string) => `/tournaments/${tournamentId}/communities`,
  getById: (tournamentId: string, id: string) => `/tournaments/${tournamentId}/communities/${id}`,
  update: (tournamentId: string, id: string) => `/tournaments/${tournamentId}/communities/${id}`,
  delete: (tournamentId: string, id: string) => `/tournaments/${tournamentId}/communities/${id}`,
  restore: (tournamentId: string, id: string) =>
    `/tournaments/${tournamentId}/communities/${id}/restore`,
});

// Courts endpoints (nested under tournaments)
export const courtEndpoints = toUrls({
  list: (tournamentId: string) => `/tournaments/${tournamentId}/courts`,
  create: (tournamentId: string) => `/tournaments/${tournamentId}/courts`,
  getById: (tournamentId: string, id: string) => `/tournaments/${tournamentId}/courts/${id}`,
  update: (tournamentId: string, id: string) => `/tournaments/${tournamentId}/courts/${id}`,
  delete: (tournamentId: string, id: string) => `/tournaments/${tournamentId}/courts/${id}`,
  restore: (tournamentId: string, id: string) =>
    `/tournaments/${tournamentId}/courts/${id}/restore`,
});

// Groups endpoints (nested under tournaments)
export const groupEndpoints = toUrls({
  list: (tournamentId: string) => `/tournaments/${tournamentId}/groups`,
  create: (tournamentId: string) => `/tournaments/${tournamentId}/groups`,
  getById: (tournamentId: string, id: string) => `/tournaments/${tournamentId}/groups/${id}`,
  update: (tournamentId: string, id: string) => `/tournaments/${tournamentId}/groups/${id}`,
  delete: (tournamentId: string, id: string) => `/tournaments/${tournamentId}/groups/${id}`,
  restore: (tournamentId: string, id: string) =>
    `/tournaments/${tournamentId}/groups/${id}/restore`,
  standings: (tournamentId: string) => `/tournaments/${tournamentId}/groups/standings`,
  groupStandings: (tournamentId: string, groupId: string) =>
    `/tournaments/${tournamentId}/groups/${groupId}/standings`,
});

// Players endpoints (nested under tournaments)
export const playerEndpoints = toUrls({
  list: (tournamentId: string) => `/tournaments/${tournamentId}/players`,
  create: (tournamentId: string) => `/tournaments/${tournamentId}/players`,
  getById: (tournamentId: string, id: string) => `/tournaments/${tournamentId}/players/${id}`,
  update: (tournamentId: string, id: string) => `/tournaments/${tournamentId}/players/${id}`,
  delete: (tournamentId: string, id: string) => `/tournaments/${tournamentId}/players/${id}`,
  restore: (tournamentId: string, id: string) =>
    `/tournaments/${tournamentId}/players/${id}/restore`,
});

// Player Pairs endpoints (nested under tournaments)
export const playerPairEndpoints = toUrls({
  list: (tournamentId: string) => `/tournaments/${tournamentId}/player-pairs`,
  create: (tournamentId: string) => `/tournaments/${tournamentId}/player-pairs`,
  getById: (tournamentId: string, id: string) => `/tournaments/${tournamentId}/player-pairs/${id}`,
  update: (tournamentId: string, id: string) => `/tournaments/${tournamentId}/player-pairs/${id}`,
  delete: (tournamentId: string, id: string) => `/tournaments/${tournamentId}/player-pairs/${id}`,
  restore: (tournamentId: string, id: string) =>
    `/tournaments/${tournamentId}/player-pairs/${id}/restore`,
});

// Phases endpoints (nested under tournaments)
export const phaseEndpoints = toUrls({
  list: (tournamentId: string) => `/tournaments/${tournamentId}/phases`,
  create: (tournamentId: string) => `/tournaments/${tournamentId}/phases`,
  getById: (tournamentId: string, id: string) => `/tournaments/${tournamentId}/phases/${id}`,
  update: (tournamentId: string, id: string) => `/tournaments/${tournamentId}/phases/${id}`,
  delete: (tournamentId: string, id: string) => `/tournaments/${tournamentId}/phases/${id}`,
  restore: (tournamentId: string, id: string) =>
    `/tournaments/${tournamentId}/phases/${id}/restore`,
});

// Rounds endpoints (nested under phases)
export const roundEndpoints = toUrls({
  list: (phaseId: string) => `/phases/${phaseId}/rounds`,
  create: (phaseId: string) => `/phases/${phaseId}/rounds`,
  getById: (phaseId: string, id: string) => `/phases/${phaseId}/rounds/${id}`,
  update: (phaseId: string, id: string) => `/phases/${phaseId}/rounds/${id}`,
  delete: (phaseId: string, id: string) => `/phases/${phaseId}/rounds/${id}`,
  restore: (phaseId: string, id: string) => `/phases/${phaseId}/rounds/${id}/restore`,
});

// Player Registration endpoints (nested under tournaments)
export const playerRegistrationEndpoints = toUrls({
  list: (tournamentId: string) => `/tournaments/${tournamentId}/player-registrations`,
  getById: (tournamentId: string, playerId: string) =>
    `/tournaments/${tournamentId}/player-registrations/${playerId}`,
  register: (tournamentId: string, playerId: string) =>
    `/tournaments/${tournamentId}/player-registrations/${playerId}/register`,
  unregister: (tournamentId: string, playerId: string) =>
    `/tournaments/${tournamentId}/player-registrations/${playerId}/register`,
  summary: (tournamentId: string) => `/tournaments/${tournamentId}/player-registrations/summary`,
});

// Matches endpoints (nested under tournaments)
export const matchEndpoints = toUrls({
  list: (tournamentId: string) => `/tournaments/${tournamentId}/matches`,
  create: (tournamentId: string) => `/tournaments/${tournamentId}/matches`,
  getById: (tournamentId: string, id: string) => `/tournaments/${tournamentId}/matches/${id}`,
  update: (tournamentId: string, id: string) => `/tournaments/${tournamentId}/matches/${id}`,
  seed: (tournamentId: string, id: string) => `/tournaments/${tournamentId}/matches/${id}/seed`,
  start: (tournamentId: string, id: string) => `/tournaments/${tournamentId}/matches/${id}/start`,
  complete: (tournamentId: string, id: string) =>
    `/tournaments/${tournamentId}/matches/${id}/complete`,
  walkover: (tournamentId: string, id: string) =>
    `/tournaments/${tournamentId}/matches/${id}/walkover`,
  correctScore: (tournamentId: string, id: string) =>
    `/tournaments/${tournamentId}/matches/${id}/correct-score`,
  unseedA: (tournamentId: string, id: string) =>
    `/tournaments/${tournamentId}/matches/${id}/seed/a`,
  unseedB: (tournamentId: string, id: string) =>
    `/tournaments/${tournamentId}/matches/${id}/seed/b`,
  reset: (tournamentId: string, id: string) => `/tournaments/${tournamentId}/matches/${id}/reset`,
  clearSchedule: (tournamentId: string, id: string) =>
    `/tournaments/${tournamentId}/matches/${id}/clear-schedule`,
  generateBracket: (tournamentId: string) => `/tournaments/${tournamentId}/brackets/generate`,
});

// Second Place Rankings endpoints (nested under tournaments)
export const secondPlaceRankingEndpoints = toUrls({
  list: (tournamentId: string) => `/tournaments/${tournamentId}/second-place-rankings`,
  generate: (tournamentId: string) => `/tournaments/${tournamentId}/second-place-rankings/generate`,
});

// Transactions endpoints (nested under tournaments)
export const transactionEndpoints = toUrls({
  list: (tournamentId: string) => `/tournaments/${tournamentId}/transactions`,
  create: (tournamentId: string) => `/tournaments/${tournamentId}/transactions`,
  getById: (tournamentId: string, id: string) => `/tournaments/${tournamentId}/transactions/${id}`,
  update: (tournamentId: string, id: string) => `/tournaments/${tournamentId}/transactions/${id}`,
  delete: (tournamentId: string, id: string) => `/tournaments/${tournamentId}/transactions/${id}`,
  restore: (tournamentId: string, id: string) =>
    `/tournaments/${tournamentId}/transactions/${id}/restore`,
});

// Billing endpoints (nested under tournaments)
export const billingEndpoints = toUrls({
  playerOutstanding: (tournamentId: string, playerId: string) =>
    `/tournaments/${tournamentId}/billing/players/${playerId}/outstanding`,
  playerReceipts: (tournamentId: string, playerId: string) =>
    `/tournaments/${tournamentId}/billing/players/${playerId}/receipts`,
  playerSummary: (tournamentId: string, playerId: string) =>
    `/tournaments/${tournamentId}/billing/players/${playerId}/summary`,
  communityOutstanding: (tournamentId: string, communityId: string) =>
    `/tournaments/${tournamentId}/billing/communities/${communityId}/outstanding`,
  communityReceipts: (tournamentId: string, communityId: string) =>
    `/tournaments/${tournamentId}/billing/communities/${communityId}/receipts`,
  communitySummary: (tournamentId: string, communityId: string) =>
    `/tournaments/${tournamentId}/billing/communities/${communityId}/summary`,
});

// Prize configuration endpoints (nested under tournaments)
export const prizeConfigEndpoints = toUrls({
  list: (tournamentId: string) => `/tournaments/${tournamentId}/prize-configs`,
  create: (tournamentId: string) => `/tournaments/${tournamentId}/prize-configs`,
  getById: (tournamentId: string, id: string) => `/tournaments/${tournamentId}/prize-configs/${id}`,
  update: (tournamentId: string, id: string) => `/tournaments/${tournamentId}/prize-configs/${id}`,
  delete: (tournamentId: string, id: string) => `/tournaments/${tournamentId}/prize-configs/${id}`,
  restore: (tournamentId: string, id: string) =>
    `/tournaments/${tournamentId}/prize-configs/${id}/restore`,
});

// Prize rank endpoints (nested under tournaments)
export const prizeRankEndpoints = toUrls({
  list: (tournamentId: string) => `/tournaments/${tournamentId}/prize-ranks`,
  create: (tournamentId: string) => `/tournaments/${tournamentId}/prize-ranks`,
  getById: (tournamentId: string, id: string) => `/tournaments/${tournamentId}/prize-ranks/${id}`,
  update: (tournamentId: string, id: string) => `/tournaments/${tournamentId}/prize-ranks/${id}`,
  delete: (tournamentId: string, id: string) => `/tournaments/${tournamentId}/prize-ranks/${id}`,
  restore: (tournamentId: string, id: string) =>
    `/tournaments/${tournamentId}/prize-ranks/${id}/restore`,
  markPaid: (tournamentId: string, id: string) =>
    `/tournaments/${tournamentId}/prize-ranks/${id}/mark-paid`,
  voidPayout: (tournamentId: string, id: string) =>
    `/tournaments/${tournamentId}/prize-ranks/${id}/void-payout`,
});
