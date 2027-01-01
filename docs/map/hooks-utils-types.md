<!-- Map of the codebase. Tables were extracted from the code (imports, exports, hooks, endpoints); descriptions were written by hand. Verified at commit 9d281bd. If code and map disagree, the code wins: fix the map in the same PR. -->

# Hooks, utils, types, constants

## Hooks (`src/hooks/`)

| Hook | What it does | Use it when |
| --- | --- | --- |
| `useAlert()` | Returns a function `(options: AlertOptions) => void` that shows a toast through `AlertProvider`. | After mutations. Only works inside React. Code outside React (the `QueryClient` caches) uses `emitAlert` from `src/utils/alertEmitter.ts`; `AlertProvider` subscribes to it. Do not alert failures: the global handler does. |
| `useActiveTournament()` | Reactive active tournament id (`""` if none); re-renders on `TOURNAMENT_CHANGE_EVENT`. | Any tournament-scoped page or component, instead of `storage.get(StorageKey.ActiveTournamentId)`. |
| `useActiveTournamentName()` | Reactive active tournament name. | Showing the name outside a form, e.g. the shell banner. |
| `useDebounce(value, delay=500)` | Debounced string. | Search inputs before querying. |
| `useScreenSize()` and `useIsPhone/Tablet/Desktop/SmallPhone/SmallerThanDesktop/SmallerThanTablet/TabletOrPhone` | Viewport category. | JS-driven responsive behavior. Currently used by `pagination`, `input`, `matches` and `transactions`. |
| `useSetupProgress(tournamentId)` | The six setup steps with count/done, the next step and done count, from list totals. | The dashboard checklist and any other setup progress. |
| `useSlicedPages({...})` | Client-side pagination of an in-memory array. | Lists fetched in full. |

## Utils (`src/utils/`)

| File | Key exports | Notes |
| --- | --- | --- |
| `storage.ts` | `storage.get/set/remove/clearAuth`, `StorageKey` | **Cookie-based** (7 days, `SameSite=Strict`), not localStorage. Keys: `at` token, `ui/un/ue` user, `ur` roles, `atid/atn` active tournament. |
| `alertEmitter.ts` | `emitAlert`, `subscribeAlerts` | Lets non-React code (TanStack cache handlers) raise a toast. `AlertProvider` subscribes. |
| `form.ts` | `validator(value, rules, options)`, `passwordValidator` | Returns the first failing rule key. `minLength`/`maxLength` do nothing without `options`. `PASSWORD_LEN_MIN` is 12 in `constants/user.ts` (matches the API). |
| `table.ts` | `dataSourceFormatter(data, idKey)` | Adds the `key` that `Table` needs. |
| `court.ts` | `compareCourtName` | Natural name order for court lists; the API returns courts by id. |
| `date.ts` | many date helpers (`formatDate`, `formatDateRange`, `getStartOfDay`, `addDays`, `formatDuration`, ...) | No date library; plain `Date` helpers. |
| `string.ts` | `getInitials`, `formatCurrency` | |
| `pair.ts` | `formatPairLabel` | Compact nullable-safe `Player 1 / Player 2` labels for match UI. |
| `array.ts` | `arrToMap`, `groupArrayById`, `flatten`, `filterTree`, `paginateArray` | |
| `routeGuards.ts` | `requireRoles(queryClient, allowed)` | `beforeLoad` role check; reuses a fresh cached profile but refetches when stale, redirects to `/` if no allowed role. For prize routes. |
| `ripple.ts` | `createRipple` | Click ripple effect helper. |

## Types (`src/types/`)

One file per API resource (`players.ts`, `matches.ts`, `transactions.ts`, ...) mirroring the API DTOs (see `docs/api_endpoints.md`), plus `common.ts` (`ListResponse<T>`, `DetailResponse<T>`, `ApiErrorResponse`), `form.d.ts` (form rule names), `roles.ts`. List responses are `{ data: { items, total, page, limit } }`. Feature-local view types sit in `src/features/<feature>/type.ts`.

## Constants (`src/constants/`)

- `auth.ts`: `ROLES` (`superadmin`, `admin`, `viewer`). `user.ts`: `USER_ROLES`, `ROLE_NAME_TO_ID` (superadmin 1, admin 2, viewer 3), `PASSWORD_LEN_MIN`.
- `tournament.ts`: `TOURNAMENT_CHANGE_EVENT` (window event fired when the active tournament changes). `transaction.ts`: `TRANSACTION_TYPE_OPTIONS`. `time.ts`: time constants. `eventDay.ts`: `EVENT_DAY_REFETCH_MS` (20 s background refetch for event-day screens; Schedule match lists today). `matchRest.ts`: `RECOMMENDED_REST_MINUTES` (15), `ESTIMATED_MATCH_MINUTES` (20).

## Localization (`src/i18n/`)

| File | Key exports | Notes |
| --- | --- | --- |
| `locale.ts` | `useLocale`, `useMessages(namespace)`, `Locale`, `INTL_LOCALE` | Default `id`. |
| `LocaleProvider.tsx` | `LocaleProvider`, `LocaleScope` | Provider persists `bo.locale` in `localStorage`. `LocaleScope` pins untranslated screens to English. |
| `messages/*.ts` | `common`, `shell`, `phases`, `rounds`, `matches`, `matchActions`, `matchForms`, `matchesPage`, `schedule`, `prizeConfigs`, `tournaments` | One file per namespace, `{ id, en }` with `id: typeof en`. `matches` holds the match setup terminology (Generate Bracket, target score, Assign pairs) and the shared `tbd` label. `matchActions` holds match statuses, row actions, confirmations and result modals; `matchForms` the create/update forms, match detail and short-rest text; `matchesPage` the Matches page, list, filters and bracket; `schedule` the Schedule page and its court and group views. `common` also holds the `LastUpdated` copy. |

A translated page must be added to `localizedPaths` in `DashboardLayout.tsx` (an entry also covers its child paths, e.g. `/rounds` covers `/rounds/$phaseId`); all other pages render as English with `lang="en"`.
