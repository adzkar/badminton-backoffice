<!-- Map of the codebase. Tables were extracted from the code (imports, exports, hooks, endpoints); descriptions were written by hand. Verified at commit 9d281bd. If code and map disagree, the code wins: fix the map in the same PR. -->

# Service map

Every domain in `src/services/<domain>/` follows `docs/SERVICE_LAYER.md`: one hook per file, `queryKeys.ts`, and an `index.ts` barrel. Import from the barrel: `import { useGetPlayers } from "@/services/players"`. Endpoints are declared once in `src/services/endpoints.ts` (wrapped by `toUrls`, which prefixes the API base URL).

Shared plumbing: `utils.ts` (`handleResponse` throws `ApiError`; `getAuthHeaders` adds the bearer token; `fetchAllPages` pages through `total`/`limit`), `useInfiniteList.ts` (shared `useInfiniteQuery` accumulation for infinite-select hooks), `errorHandler.ts` (`ApiError`, `parseErrorMessage`, `setupUnauthorizedHandler` clears auth on 401), `urlBuilder.ts`, `globalErrorHandler.ts` (`notifyApiError`, `notifyQueryError`).

**Fetching a whole list:** the API clamps `page_size` to 100 (default 10 when omitted). The list hooks for matches, courts, communities, groups, phases, rounds, player pairs and tournaments accept `all: true`, which fetches every page and returns one merged `ListResponse`. Never pass `page_size` above 100.

**Conventions:** queries use `useQuery`/`useInfiniteQuery` with `enabled: !!tournamentId`; mutations use `useMutation` and the **caller** invalidates queries and handles `onSuccess`/`onError`. Most domains are scoped to a tournament id (first arg). Failed mutations are alerted globally by the `MutationCache` handler in `src/main.tsx` through the shared `notifyApiError` in `globalErrorHandler.ts`: it shows the API `message`, skips `401` and `meta: { silent: true }` (set on `useMutation` options, as `useLogin` does). Callers must not add an `onError` alert, and must `try/catch` `mutateAsync`. Failed queries are alerted by the `QueryCache` handler (`notifyQueryError`) while the query has no data yet, as are infinite-scroll next-page failures; a failed background refetch with existing data stays quiet. Same `401` / `meta.silent` rules.

| Domain | Hook | Kind | HTTP | Endpoint | Args |
| --- | --- | --- | --- | --- | --- |
| `auth` | `useAuth` | composite | - | - | `` |
| `auth` | `useGetProfile` | query | GET | `authEndpoints.profile` | `` |
| `auth` | `useLogin` | mutation | POST | `authEndpoints.login` | `` |
| `auth` | `useLogout` | mutation | POST | `authEndpoints.logout` | `` |
| `billing` | `useGetCommunityOutstanding` | query | GET | `billingEndpoints.communityOutstanding` | `tournamentId: string, communityId: string` |
| `billing` | `useGetCommunityReceipts` | query | GET | `billingEndpoints.communityReceipts` | `tournamentId: string, communityId: string` |
| `billing` | `useGetCommunitySummary` | query | GET | `billingEndpoints.communitySummary` | `tournamentId: string, communityId: string` |
| `billing` | `useGetPlayerOutstanding` | query | GET | `billingEndpoints.playerOutstanding` | `tournamentId: string, playerId: string` |
| `billing` | `useGetPlayerReceipts` | query | GET | `billingEndpoints.playerReceipts` | `tournamentId: string, playerId: string` |
| `billing` | `useGetPlayerSummary` | query | GET | `billingEndpoints.playerSummary` | `tournamentId: string, playerId: string` |
| `communities` | `useCommunitiesInfinite` | query | GET | `communityEndpoints.list` | `options: UseCommunitiesInfiniteOptions,` |
| `communities` | `useCreateCommunity` | mutation | POST | `communityEndpoints.create` | `tournamentId: string` |
| `communities` | `useDeleteCommunity` | mutation | DELETE | `communityEndpoints.delete` | `tournamentId: string` |
| `communities` | `useGetCommunities` | query | GET | `communityEndpoints.list` | `tournamentId: string, query?: ListCommunitiesQuery` |
| `communities` | `useGetCommunity` | query | GET | `communityEndpoints.getById` | `tournamentId: string, id: string` |
| `communities` | `useRestoreCommunity` | mutation | POST | `communityEndpoints.restore` | `tournamentId: string` |
| `communities` | `useUpdateCommunity` | mutation | PUT | `communityEndpoints.update` | `tournamentId: string` |
| `courts` | `useCourtsInfinite` | query | GET | `courtEndpoints.list` | `options: UseCourtsInfiniteOptions` |
| `courts` | `useCreateCourt` | mutation | POST | `courtEndpoints.create` | `tournamentId: string` |
| `courts` | `useDeleteCourt` | mutation | DELETE | `courtEndpoints.delete` | `tournamentId: string` |
| `courts` | `useGetCourt` | query | GET | `courtEndpoints.getById` | `tournamentId: string, id: string` |
| `courts` | `useGetCourts` | query | GET | `courtEndpoints.list` | `tournamentId: string, query?: ListCourtsQuery, options?: { live?: boolean }` (`live`: polls every `EVENT_DAY_REFETCH_MS`, keeps previous data on key change) |
| `courts` | `useRestoreCourt` | mutation | POST | `courtEndpoints.restore` | `tournamentId: string` |
| `courts` | `useUpdateCourt` | mutation | PUT | `courtEndpoints.update` | `tournamentId: string` |
| `group-standings` | `useGetAllGroupStandings` | query | GET | `groupEndpoints.standings` | `tournamentId: string` |
| `group-standings` | `useGetGroupStandings` | query | GET | `groupEndpoints.groupStandings` | `tournamentId: string, groupId: string` |
| `groups` | `useCreateGroup` | mutation | POST | `groupEndpoints.create` | `tournamentId: string` |
| `groups` | `useDeleteGroup` | mutation | DELETE | `groupEndpoints.delete` | `tournamentId: string` |
| `groups` | `useGetGroup` | query | GET | `groupEndpoints.getById` | `tournamentId: string, id: string` |
| `groups` | `useGetGroups` | query | GET | `groupEndpoints.list` | `tournamentId: string, query?: ListGroupsQuery` |
| `groups` | `useRestoreGroup` | mutation | POST | `groupEndpoints.restore` | `tournamentId: string` |
| `groups` | `useUpdateGroup` | mutation | PUT | `groupEndpoints.update` | `tournamentId: string` |
| `matches` | `useClearScheduleMatch` | mutation | POST | `matchEndpoints.clearSchedule` | `tournamentId: string` |
| `matches` | `useCompleteMatch` | mutation | POST | `matchEndpoints.complete` | `tournamentId: string` |
| `matches` | `useCorrectScore` | mutation | POST | `matchEndpoints.correctScore` | `tournamentId: string` |
| `matches` | `useCreateMatch` | mutation | POST | `matchEndpoints.create` | `tournamentId: string` |
| `matches` | `useGenerateBracket` | mutation | POST | `matchEndpoints.generateBracket` | `tournamentId: string` |
| `matches` | `useGetMatch` | query | GET | `matchEndpoints.getById` | `tournamentId: string, id: string` |
| `matches` | `useGetMatches` | query | GET | `matchEndpoints.list` | `tournamentId: string, query?: ListMatchesQuery, options?: { live?: boolean }` (`live`: polls every `EVENT_DAY_REFETCH_MS`, keeps previous data on key change) |
| `matches` | `useResetMatch` | mutation | POST | `matchEndpoints.reset` | `tournamentId: string` |
| `matches` | `useSeedMatch` | mutation | POST | `matchEndpoints.seed` | `tournamentId: string` |
| `matches` | `useStartMatch` | mutation | POST | `matchEndpoints.start` | `tournamentId: string, options?: { onSettled?: () => unknown }` |
| `matches` | `useUnseedMatchA` | mutation | DELETE | `matchEndpoints.unseedA` | `tournamentId: string` |
| `matches` | `useUnseedMatchB` | mutation | DELETE | `matchEndpoints.unseedB` | `tournamentId: string` |
| `matches` | `useUpdateMatch` | mutation | PATCH | `matchEndpoints.update` | `tournamentId: string` |
| `matches` | `useWalkoverMatch` | mutation | POST | `matchEndpoints.walkover` | `tournamentId: string` |
| `phases` | `useCreatePhase` | mutation | POST | `phaseEndpoints.create` | `tournamentId: string` |
| `phases` | `useDeletePhase` | mutation | DELETE | `phaseEndpoints.delete` | `tournamentId: string` |
| `phases` | `useGetPhase` | query | GET | `phaseEndpoints.getById` | `tournamentId: string, id: string` |
| `phases` | `useGetPhases` | query | GET | `phaseEndpoints.list` | `tournamentId: string, query?: ListPhasesQuery` |
| `phases` | `useRestorePhase` | mutation | POST | `phaseEndpoints.restore` | `tournamentId: string` |
| `phases` | `useUpdatePhase` | mutation | PUT | `phaseEndpoints.update` | `tournamentId: string` |
| `player-pairs` | `useCreatePlayerPair` | mutation | POST | `playerPairEndpoints.create` | `tournamentId: string` |
| `player-pairs` | `useDeletePlayerPair` | mutation | DELETE | `playerPairEndpoints.delete` | `tournamentId: string` |
| `player-pairs` | `useGetPlayerPair` | query | GET | `playerPairEndpoints.getById` | `tournamentId: string, id: string` |
| `player-pairs` | `useGetPlayerPairs` | query | GET | `playerPairEndpoints.list` | `tournamentId: string, query?: ListPlayerPairsQuery` |
| `player-pairs` | `usePlayerPairsInfinite` | query | GET | `playerPairEndpoints.list` | `options: UsePlayerPairsInfiniteOptions,` |
| `player-pairs` | `useRestorePlayerPair` | mutation | POST | `playerPairEndpoints.restore` | `tournamentId: string` |
| `player-pairs` | `useUpdatePlayerPair` | mutation | PUT | `playerPairEndpoints.update` | `tournamentId: string` |
| `player-registration` | `useGetRegistrationSummary` | query | GET | `playerRegistrationEndpoints.summary` | `tournamentId: string` |
| `player-registration` | `useGetTournamentPlayer` | query | GET | `playerRegistrationEndpoints.getById` | `tournamentId: string, playerId: string` |
| `player-registration` | `useGetTournamentPlayers` | query | GET | `playerRegistrationEndpoints.list` | `tournamentId: string, query?: ListTournamentPlayersQuery,` |
| `player-registration` | `useRegisterPlayer` | mutation | POST | `playerRegistrationEndpoints.register` | `tournamentId: string, playerId: string` |
| `player-registration` | `useUnregisterPlayer` | mutation | DELETE | `playerRegistrationEndpoints.unregister` | `tournamentId: string` |
| `players` | `useCreatePlayer` | mutation | POST | `playerEndpoints.create` | `tournamentId: string` |
| `players` | `useDeletePlayer` | mutation | DELETE | `playerEndpoints.delete` | `tournamentId: string` |
| `players` | `useGetPlayer` | query | GET | `playerEndpoints.getById` | `tournamentId: string, id: string` |
| `players` | `useGetPlayers` | query | GET | `playerEndpoints.list` | `tournamentId: string, query?: ListPlayersQuery` |
| `players` | `usePlayersInfinite` | query | GET | `playerEndpoints.list` | `options: UsePlayersInfiniteOptions` |
| `players` | `useRestorePlayer` | mutation | POST | `playerEndpoints.restore` | `tournamentId: string` |
| `players` | `useUpdatePlayer` | mutation | PUT | `playerEndpoints.update` | `tournamentId: string` |
| `prize` | `useCreatePrizeConfig` | mutation | POST | `prizeConfigEndpoints.create` | `tournamentId: string` |
| `prize` | `useCreatePrizeRank` | mutation | POST | `prizeRankEndpoints.create` | `tournamentId: string` |
| `prize` | `useDeletePrizeConfig` | mutation | DELETE | `prizeConfigEndpoints.delete` | `tournamentId: string` |
| `prize` | `useDeletePrizeRank` | mutation | DELETE | `prizeRankEndpoints.delete` | `tournamentId: string` |
| `prize` | `useGetPrizeConfig` | query | GET | `prizeConfigEndpoints.getById` | `tournamentId: string, id: string` |
| `prize` | `useGetPrizeConfigs` | query | GET | `prizeConfigEndpoints.list` | `tournamentId: string, query?: ListPrizeConfigsQuery` |
| `prize` | `useGetPrizeRank` | query | GET | `prizeRankEndpoints.getById` | `tournamentId: string, id: string` |
| `prize` | `useGetPrizeRanks` | query | GET | `prizeRankEndpoints.list` | `tournamentId: string, query?: ListPrizeRanksQuery` |
| `prize` | `useMarkPrizeRankPaid` | mutation | POST | `prizeRankEndpoints.markPaid` | `tournamentId: string` |
| `prize` | `useRestorePrizeConfig` | mutation | POST | `prizeConfigEndpoints.restore` | `tournamentId: string` |
| `prize` | `useRestorePrizeRank` | mutation | POST | `prizeRankEndpoints.restore` | `tournamentId: string` |
| `prize` | `useUpdatePrizeConfig` | mutation | PUT | `prizeConfigEndpoints.update` | `tournamentId: string` |
| `prize` | `useUpdatePrizeRank` | mutation | PUT | `prizeRankEndpoints.update` | `tournamentId: string` |
| `prize` | `useVoidPrizeRankPayout` | mutation | POST | `prizeRankEndpoints.voidPayout` | `tournamentId: string` |
| `roles` | `useGetRoles` | query | GET | `roleEndpoints.list` | `query?: ListRolesQuery` |
| `rounds` | `useCreateRound` | mutation | POST | `roundEndpoints.create` | `phaseId: string` |
| `rounds` | `useDeleteRound` | mutation | DELETE | `roundEndpoints.delete` | `phaseId: string` |
| `rounds` | `useGetRound` | query | GET | `roundEndpoints.getById` | `phaseId: string, id: string` |
| `rounds` | `useGetRounds` | query | GET | `roundEndpoints.list` | `phaseId: string, query?: ListRoundsQuery` |
| `rounds` | `useRestoreRound` | mutation | POST | `roundEndpoints.restore` | `phaseId: string` |
| `rounds` | `useRoundsInfinite` | query | GET | `roundEndpoints.list` | `options: UseRoundsInfiniteOptions` |
| `rounds` | `useUpdateRound` | mutation | PUT | `roundEndpoints.update` | `phaseId: string` |
| `second-place-rankings` | `useGenerateSecondPlaceRankings` | mutation | POST | `secondPlaceRankingEndpoints.generate` | `tournamentId: string` |
| `second-place-rankings` | `useGetSecondPlaceRankings` | query | GET | `secondPlaceRankingEndpoints.list` | `tournamentId: string` |
| `tournaments` | `useCreateTournament` | mutation | POST | `tournamentEndpoints.create` | `` |
| `tournaments` | `useDeleteTournament` | mutation | DELETE | `tournamentEndpoints.delete` | `` |
| `tournaments` | `useGetTournament` | query | GET | `tournamentEndpoints.getById` | `id: string` |
| `tournaments` | `useGetTournaments` | query | GET | `tournamentEndpoints.list` | `query?: ListTournamentsQuery` |
| `tournaments` | `useRestoreTournament` | mutation | POST | `tournamentEndpoints.restore` | `` |
| `tournaments` | `useTournamentsInfinite` | query | GET | `tournamentEndpoints.list` | `options: UseTournamentsInfiniteOptions = {},` |
| `tournaments` | `useUpdateTournament` | mutation | PUT | `tournamentEndpoints.update` | `` |
| `transaction-types` | `useGetTransactionType` | query | GET | `transactionTypeEndpoints.getById` | `id: string` |
| `transaction-types` | `useGetTransactionTypes` | query | GET | `transactionTypeEndpoints.list` | `query?: ListTransactionTypesQuery` |
| `transactions` | `useCreateTransaction` | mutation | POST | `transactionEndpoints.create` | `tournamentId: string` |
| `transactions` | `useDeleteTransaction` | mutation | DELETE | `transactionEndpoints.delete` | `tournamentId: string` |
| `transactions` | `useGetTransaction` | query | GET | `transactionEndpoints.getById` | `tournamentId: string, id: string` |
| `transactions` | `useGetTransactions` | query | GET | `transactionEndpoints.list` | `tournamentId: string, query?: ListTransactionsQuery` |
| `transactions` | `useRestoreTransaction` | mutation | POST | `transactionEndpoints.restore` | `tournamentId: string` |
| `transactions` | `useUpdateTransaction` | mutation | PUT | `transactionEndpoints.update` | `tournamentId: string` |
| `users` | `useCreateUser` | mutation | POST | `userEndpoints.create` | `` |
| `users` | `useDeleteUser` | mutation | DELETE | `userEndpoints.delete` | `` |
| `users` | `useGetUser` | query | GET | `userEndpoints.getById` | `id: string` |
| `users` | `useGetUsers` | query | GET | `userEndpoints.list` | `query?: ListUsersQuery` |
| `users` | `useRestoreUser` | mutation | POST | `userEndpoints.restore` | `` |
| `users` | `useUpdateUser` | mutation | PUT | `userEndpoints.update` | `` |

## Notes

- `matches` has the lifecycle mutations: `useStartMatch`, `useCompleteMatch`, `useWalkoverMatch`, `useCorrectScore`, `useResetMatch`, `useClearScheduleMatch`, `useSeedMatch`, `useUnseedMatchA/B`, `useGenerateBracket`. The API rejects invalid transitions with `409`. Reads (`useGetMatches`, `useGetMatch`) return the nested `MatchListItem`; save actions return the flat `MatchRecord` (ids only, no nested pairs), `useCorrectScore` returns `CorrectedMatch` (adds `manual_prize_review_required`), and `useGenerateBracket` returns a bare `GeneratedBracket` with no `{ data, message }` envelope.
- `useXInfinite` hooks back the searchable infinite-scroll selects and delegate page accumulation to `useInfiniteList` (see `docs/select-infinite-scroll.md`).
- List hooks for soft-deletable resources take `include_deleted` in their query (it is part of the query key); infinite variants expose it as `includeDeleted` in their options.
- `useRestore*` hooks exist for users, tournaments, communities, courts, groups, phases, rounds, players, player pairs, transactions, prize ranks and prize configs; users, tournaments, communities, courts, prize configs, prize ranks, groups, phases, rounds, players and player pairs wire them into screens today.
- `prize` configs have a screen (`/prize-configs`); prize ranks are listed, placed, edited, deleted, restored, marked as paid and voided on `/prize-ranks`. Mark-paid and void write/remove transaction rows, so their callers also invalidate `transactions` and `billing`. Unpaid rank amounts are recalculated by the API on every read (live); a paid rank shows its frozen payout. Prize rank requests carry placement only (`rank`, `pair_id`); `gross_amount`, `shuttle_deduction` and `net_amount` are response-only and calculated by the API. `useGetPrizeConfigs` returns a plain array in `data` (not paginated). A paid rank is locked (`409` on update/delete/restore) until `useVoidPrizeRankPayout`.
- `player-registration` is the per-tournament registration of a player (register/unregister, registration summary); `players` is the global player record.
- The API contract is `docs/api_endpoints.md`.
