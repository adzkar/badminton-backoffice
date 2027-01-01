# AGENTS.md

Guidance for AI coding agents (and humans) working in this repo. Keep it short; details live in `docs/`.

## What this is

Badminton tournament **backoffice**: an admin web app for tournaments, players, pairs, groups/phases/rounds, matches and schedule, transactions and billing. React 19 + TypeScript + Vite, TanStack Router (file-based), TanStack Query, TanStack Form, Tailwind v4. The backend is a separate repo (`badminton-tournament-api`); the contract copy is `docs/api_endpoints.md`.

## Commands

| Task | Command |
| --- | --- |
| Dev server | `npm run dev` |
| Type-check + build | `npm run build` (`tsc -b && vite build`) |
| Lint | `npm run lint` (oxlint) |
| Format / check | `npm run format` / `npm run format:check` (oxfmt) |

There is **no test runner**; CI runs `npx tsc -b`, `npm run lint` and `npm run format:check` on PRs and pushes to `master`. Before finishing a change run the same commands locally. The husky pre-commit hook runs oxfmt and oxlint only (no type-check). If `tsc` reports a missing module (e.g. `qrcode.react`), run `npm install`: `node_modules` can lag behind `package.json`.

## Deploying

Netlify automatic builds and PR Deploy Previews are off. Production deploys only when a numeric-leading release tag matching `v[0-9]*` is pushed (`.github/workflows/deploy.yml`); see the README "Deploying" section. Release with `npm run release -- <patch|minor|major>` (keeps `package.json` and the tag in sync); never create or push release tags by hand, and do not release unless asked. Keep deploy workflows least-privileged: declare the minimum `GITHUB_TOKEN` `permissions`, and never run a floating `@latest` package while deploy secrets are in scope — pin the CLI version or lock it as a dependency.

## Architecture in one picture

```
src/routes/_authenticated/<x>.tsx   thin, lazy-loads the page   (never put logic here)
        ↓
src/features/<x>/<X>Page.tsx        screen: table + dialogs (Create/Update/Delete/Detail*)
        ↓
src/services/<domain>/use*.ts       one TanStack Query hook per endpoint (+ queryKeys.ts, index.ts barrel)
        ↓
src/services/endpoints.ts           every URL, declared once
```

Shared UI: `src/components/`. Types mirroring API DTOs: `src/types/`. Helpers: `src/utils/`, `src/hooks/`, `src/constants/`. Path alias: `@/` = `src/`.

## Where do I add...?

| I want to... | Do this |
| --- | --- |
| a new page | feature folder + route file + nav item (steps in `docs/map/routes.md`) |
| a new API call | endpoint in `endpoints.ts`, type in `src/types/`, hook + `queryKeys.ts` entry + barrel export in `src/services/<domain>/` (`docs/SERVICE_LAYER.md`) |
| a form dialog | copy a sibling `Create*`/`Update*` + `*Form.tsx` (e.g. `src/features/courts/`) |
| a shared component | `src/components/<camelCase>/` (`docs/COMPONENT_STRUCTURE.md`, `docs/map/components.md`) |
| a nav item / role visibility | `DashboardLayout.tsx` nav config |

## Conventions

- Call the API only through service hooks; never `fetch` in features. Mutations are handled by the **caller**: invalidate the query in `onSuccess`, show success feedback with `useAlert()` (`src/hooks/useAlert.ts`) in `onSuccess`. Failed mutations are alerted globally with the API `message` (`MutationCache` in `src/main.tsx`); do not add a local `onError` alert. Set `meta: { silent: true }` on the `useMutation` options only for a custom error UI (login). Callers that `await mutateAsync` must `try/catch`.
- Invalidate lists with the prefix key that ends at `"list"` (e.g. `["tournaments", tournamentId, "phases", "list"]`), never `queryKeys.getX(id)` called without its query argument: the trailing `undefined` matches no paginated query, so the list never refetches. When a mutation creates or changes another module's records that the same screen shows, invalidate that module too (e.g. Generate Bracket also invalidates the phase's rounds; updating a user also invalidates the profile).
- A caught `mutateAsync` does not skip code after the `try/catch`. Put success-only cleanup (closing a dialog, clearing editing state) in `onSuccess` or inside the `try` after the `await`, never unconditionally after the caught call (reference: the delete confirmation in `src/features/transactions/TransactionsPage.tsx`).
- Do not invoke a mutation's `reset` from form field change handlers while that mutation is pending: `reset` returns `isPending` to idle and can re-enable submit for a concurrent duplicate request. Disable fields while submitting and only clear mutation error state when idle (reference: `src/features/prize-ranks/PrizeRankForm.tsx`).
- When changing a shared dialog's submit/close contract, audit every consumer. A `Promise<unknown> | void` prop still accepts fire-and-forget `mutate` callbacks, so TypeScript will not catch a view that relied on the dialog closing itself; close on mutation success in the caller instead (reference: `submitModal` in `src/features/matches/useMatchActions.tsx`).
- When a dialog must be temporarily non-closeable while a mutation is pending, pass `undefined` as `onClose` rather than a noop: a truthy noop still renders the X button and lets Escape/backdrop start the exit animation before snapping back open (reference: `src/features/matches/GenerateBracketModal.tsx`).
- Confirmation mutations that must close only on success need `disableClose={isPending}` on `Dialog` in addition to `disabled={isPending}` on Cancel; otherwise the close button, Escape and backdrop can still dismiss the dialog mid-mutation (reference: `src/features/courts/DeleteCourt.tsx`).
- Row-action dialogs fed by paginated or refetchable lists should capture the row object in state when the action is clicked instead of storing only the id and re-deriving it from current results, so a background refetch or page change cannot empty an open dialog or discard form state (reference: `src/features/prize-ranks/PrizeRanksPage.tsx`).
- Most resources are scoped to the **active tournament**: `useActiveTournament()` (`src/hooks/`; reads the cookie in `src/utils/storage.ts`, reactive on switch). Pass the id as the first hook argument. When adding a tournament-scoped detail route with path params, add its parent redirect to `tournamentSwitchDetailParents` in `DashboardLayout.tsx` so stale entity ids do not survive a tournament switch.
- When write access to a child resource depends on a soft-deletable parent's state, fail closed until the parent is confirmed active; prefer a list endpoint with documented `include_deleted` over a detail endpoint whose soft-delete behavior is undocumented (reference: `src/features/rounds/RoundsPage.tsx`).
- Empty-state guidance that depends on another resource's count or parent state must stay neutral until that prerequisite query has data; do not treat an unresolved count as satisfied and briefly offer the wrong create action. When the prerequisite endpoint is admin-only and the page can be opened by a viewer, pass `""` as the tournament id unless the profile confirms an admin/superadmin role so the hook's `enabled: !!tournamentId` guard skips a guaranteed 403 (reference: `src/features/player-pairs/PlayerPairsPage.tsx` and `src/features/groups/GroupsPage.tsx`).
- Lists use `Table` + `Pagination`; forms use TanStack Form + `FormValidator` + `validator()` from `src/utils/form.ts`. `minLength`/`maxLength` rules need an options argument or they do nothing.
- Format pair/player names with `formatPairLabel` (`src/utils/pair.ts`) instead of reimplementing nullable `player_1`/`player_2` fallbacks in match or dashboard UI.
- User-entered names are unbounded; when rendering them in a flex row, put `min-w-0 wrap-anywhere` on the text flex item rather than relying only on `flex-wrap` on the row, so one unbroken token cannot force the row wider than its card or dialog (reference: `src/features/matches/ScheduleMatchCard.tsx`).
- When renaming user-facing domain terminology, audit the inverse action and every menu item, dialog title, confirmation and success alert so paired operations do not mix old and new vocabulary (reference: pair assignment copy in `src/features/matches/MatchActions.tsx` and `src/features/matches/useMatchActions.tsx`).
- Search inputs that feed list hooks should pass a debounced value (`useDebounce`), especially when the hook uses `all: true`, so typing cannot start a multi-page fetch per keystroke (reference: `src/features/select-tournament/SelectTournamentPage.tsx`).
- When two domain type modules need the same API enum, import the existing exported union instead of redeclaring it, so API-wide values cannot drift (e.g. `payment_method` uses `PaymentMethod` from `src/types/transactions.ts`; reference: `src/types/prize.ts`).
- When API types or service response shapes are corrected against the backend, update the affected `docs/api_endpoints.md` contract section in the same PR rather than leaving the stale copy in place (reference: the Matches read/save split).
- Infinite-scroll `Select`s that hold a value (edit forms and filters) must seed the current value as an option when it may be outside the loaded pages; otherwise the trigger renders the placeholder while holding a valid id (reference: `withSelectedOption` and `toTransactionPlayerOptions` in `src/features/transactions/utils.ts`). When the form also keeps the selected record for derived UI, hydrate that record for initial ids as well (detail read or loaded pages) instead of only setting the id in form defaults, and keep untouched initial state distinct from a user's later selection (reference: `src/features/matches/MatchForm.tsx`).
- Infinite-scroll service hooks must use `useInfiniteList` (`src/services/useInfiniteList.ts`) rather than reimplementing page/accumulate state; pass a query key containing every scope/filter/page-size input except `page`, so scope or filter changes cannot mix rows (reference: `src/services/players/usePlayersInfinite.ts`).
- When enabling or disabling `live` polling on an event-day screen, audit that screen's `LastUpdated` keys and page JSDoc in the same change: include every mounted polled query whose data is visible, and keep unpolled setup queries out (reference: `src/features/matches/SchedulePage.tsx`).
- Retry controls for failed foreground query loads should reflect the refetch in flight (usually by passing the query's `isFetching` to the shared control) so the admin gets feedback and cannot start duplicate retries while the error state remains visible (reference: `src/components/loadError/LoadError.tsx`).
- Use existing components (`Button`, `Dialog`, `Chip`, `Input`, ...) and design tokens (`docs/design-guideline.md`) instead of raw HTML/ad-hoc colors. Icons: `@iconify/react` (`ri:` set).
- Built-in copy in shared components (visible labels and accessible names) must come from a `src/i18n/messages/` namespace via `useMessages()` rather than hardcoded English, so `LocaleScope` can localize shared controls even when the surrounding page is still pinned to English (reference: `src/components/input/PasswordInput.tsx`).
- Shared component classes live in `@layer components`, so sizing utilities such as `min-h-[...]` beat their rules. When adding global sizing to `.input`/`.btn`, audit consumers and input-like triggers for hard-coded utility sizes or missing shared classes, and add responsive utilities such as `max-lg:min-h-touch` where needed (touch sizing applies below `lg`, so tablets are covered) (reference: `src/components/input/TextAreaInput.tsx`, `src/components/input/MultipleSelect.tsx`).
- Small clickable icons and compact toggles need the same below-`lg` hit area; use `max-lg:touch-hit-area` (`src/index.css`) on a positioned control (`relative` or `absolute`) to add a transparent touch-sized hit area while preserving the visible control size (reference: `src/components/input/Input.tsx`, `src/components/input/Checkbox.tsx`, `src/components/input/Switch.tsx`).
- `Chip` renders a `<div>`, so do not wrap it in a `<span>` or another phrasing-only element. Inside flex/grid containers, keep it in a `<div>` wrapper or set `self-start`/`w-fit` so it does not become a stretching flex item (reference: the payout column in `src/features/prize-ranks/PrizeRanksPage.tsx`).
- When a screen uses `LastUpdated`, every view that can mount a tracked query key on that screen must poll it at the label's interval; a mounted but non-polling observer still has an aging `dataUpdatedAt` and falsely looks like a lost connection. If such a view is shared with setup screens, thread a `live` prop through it and enable polling only from the event-day screen so setup screens do not poll (reference: `src/features/matches/SchedulePage.tsx` and `src/features/matches/KnockoutBracketView.tsx`).
- Dialogs should focus the `tabIndex={-1}` dialog container on open rather than the first focusable control: DOM order often puts Close first, and action buttons can be destructive. Focus containment can return escaped focus to that container (reference: `src/components/dialog/Dialog.tsx`).
- Do not use `aria-controls` to discover a popover's trigger: for listboxes that attribute belongs to the combobox and points at the listbox, not the popover shell. Derive the `popover-trigger-*` id from the `popover-content-*` id or use DOM containment (reference: `src/components/popover/Popover.tsx`).
- A row-action component shared between a `Table` column and `cardLayout` is mounted in both trees (one is only CSS-hidden), so row ids alone do not make unique DOM ids; add a per-instance `useId()` suffix to `Popover` or other overlay ids (reference: `src/features/matches/MatchActions.tsx`).
- Custom select-only combobox triggers must expose both the field label and current value in the accessible name: use `aria-labelledby` with the label id plus the id of the value element (or the trigger itself), because `aria-label` or label-only `aria-labelledby` replaces the trigger content (reference: `src/components/input/Select.tsx`).
- When manually wiring `aria-describedby` on form inputs, keep helper captions (`<name>-message`) linked constantly, add the error caption (`<name>-error`) only while the field is invalid, and set matching `aria-invalid`; otherwise visible validation text is not announced. When one caption explains several inputs, render it once as a shared `Caption` with its own id and reference that id from each input rather than hard-coding another field's generated caption id (reference: `src/features/prize-configs/PrizeConfigForm.tsx`).
- Do not hand-edit `src/routeTree.gen.ts` (generated by the router plugin, but tracked in git; commit regenerated output).
- Format with oxfmt (`npm run format`); the pre-commit hook formats `src` and re-stages it.
- Every shared component, exported feature component, service hook and `*Page` has a JSDoc header (purpose, when to use, pitfalls; `@example` for shared components; hooks note their `METHOD /path`). Keep it for new code and update it when behavior changes. Do not add comments that only restate the code.
- Keep the hand-sorted tables in `docs/map/*.md` in the order already used by each table when adding rows (`features.md` alphabetically by feature, `routes.md` by route-file/URL order). Keep pathless `_` layout rows adjacent to their child routes rather than grouping them with `route.tsx`; check neighboring rows instead of appending or grouping by domain.

## Gotchas (verified against code)

- **Roles are menu-only, except prize routes.** `ROLES` filter sidebar items in `DashboardLayout.tsx`; routes only check for a token, apart from prize routes, which call `requireRoles` (`src/utils/routeGuards.ts`) in `beforeLoad` so viewers are redirected to `/`. The API enforces real permissions. Superadmin / admin / viewer.
- **Match actions live in one hook.** `useMatchActions` (`src/features/matches/`) owns start/complete/walkover/correct-score/seed/unseed/reset/clear-schedule for the five match views (`GroupPhaseView`, `KnockoutBracketView`, `KnockoutListView`, `ScheduleCourtView`, `ScheduleGroupView`); views only render `cardActions` and `modals`. Reset, clear schedule and unseed open a confirmation first (Cancel sends nothing); reset is "Undo start" on ongoing matches, and on completed/walkover its copy says advancement, standings, rankings and prize effects are not reversed. Action modals and confirmations close only on success. Schedule match lists poll (`useGetMatches(..., { live: true })`, `EVENT_DAY_REFETCH_MS`): keep `cardActions` identities stable, fill modals from the match snapshot taken at open, gate loading UI on `isLoading`, and pass stable callbacks to the memoized `ScheduleMatchCard`. Complete/walkover can return `409` after the result was committed, so match queries refetch on error too. `complete` writes `shuttles_used` as sent (omitted = `NULL`); walkover and correct-score keep the stored value when omitted.
- Mutation errors (including API `409`) show the API `message` through the global handler; `401` is skipped there because `setupUnauthorizedHandler` handles it. Failed loads alert via the `QueryCache` handler when the query has no data yet; infinite-scroll next-page failures also alert because they are foreground loads.
- Self-registration is not supported: the API always returns `403` for `POST /auth/register`, so the frontend has no register hook or endpoint.
- Frontend is behind the API for some `include_deleted`/restore UI, and billing credit fields. `useRestore*` hooks exist; users, tournaments, communities, courts, prize configs, prize ranks, groups, phases, rounds, players and player pairs wire them into screens today. Planned work: `.plan/` (local, git-ignored).
- Tables scroll horizontally on phones; icon-button tooltips do not show on touch.
- Phone sticky action rows depend on `interactive-widget=resizes-content` in the `index.html` viewport meta; Chrome/Android then shrink the layout viewport for the keyboard. iOS Safari does not, so treat keyboard-aware sticky footers as progressive enhancement there (reference: the match action modals in `src/features/matches/`).

## Parallel work: one task = one worktree + one branch

Several agents may work at once. Never share a working directory: each task gets its own git worktree and branch, so edits, installs and dev servers cannot collide. Do not work on `master` directly.

```bash
# from the main checkout (this folder)
git fetch origin
git worktree add ../badminton-backoffice-worktrees/<slug> -b <type>/<slug> origin/master
cd ../badminton-backoffice-worktrees/<slug>
cp ../../badminton-backoffice/.env .env      # .env is untracked; copy it (never commit it)
npm ci                                       # node_modules is per worktree
```

- **Branch names:** `<type>/<slug>` with the types used in commit history: `feat`, `fix`, `chore`, `docs`, `refactor` (e.g. `feat/prize-ranks-page`). Commit messages are conventional (`feat: clear schedule`).
- **One task per branch**, small PRs (aim for under ~400 changed lines). Branch from the latest `origin/master`, or from another task's branch only when it truly depends on it (say so in the PR).
- **Dev server:** `npm run dev` auto-picks the next free port; read the port from its output. Do not kill processes you did not start.
- **Verify in your worktree** before pushing: `npx tsc -b && npm run lint && npm run format:check`.
- **Clean up** after merge: `git worktree remove ../badminton-backoffice-worktrees/<slug>` then `git branch -d <type>/<slug>`. List with `git worktree list`.
- `.plan/` is git-ignored, so it does not exist inside worktrees. Read it from the main checkout by absolute path; do not copy or edit it from a worktree.

### Splitting work so agents do not collide

Safe to run in parallel (disjoint files): different feature folders (`src/features/<x>/`), different service domains (`src/services/<domain>/`), different shared component folders, docs-only changes.

Conflict hotspots: touch them in **one** task at a time, or keep your edit to a few lines and rebase often:

| File / area | Why it conflicts |
| --- | --- |
| `src/routeTree.gen.ts` (tracked, generated) | Never merge by hand. On conflict take either side, run `npm run dev` or `npx vite build` so the router plugin regenerates it, and commit the result. |
| `src/services/endpoints.ts` | Everyone adds endpoints here. Append in a new block per domain. |
| `src/components/layout/DashboardLayout.tsx` | Nav items for every new page. |
| `src/types/*.ts` shared by several domains (`billing`, `transactions`, `matches`) | Same DTOs edited by several tasks. |
| `src/features/matches/useMatchActions.tsx` and the action modals | Shared by all five match views; one agent owns match-action changes. |
| `package.json`, `package-lock.json` | Dependency changes: one task, merged first. |
| `docs/map/*.md`, `AGENTS.md` | Update in the same PR as the structure change; if two PRs touch the same map file, rebase and re-run the check below. |

Rules of thumb: state the files you will touch before starting; if another worktree owns a hotspot, wait or ask rather than editing it; rebase on `origin/master` (`git fetch && git rebase origin/master`) before opening the PR; never force-push a branch you did not create; never `git add -A` blindly (check `git status` for `.env`, build output, or other agents' files).

## Map and docs index

| Need | Read |
| --- | --- |
| URL → page → services, roles, adding a page | `docs/map/routes.md` |
| Feature folders and the matches feature breakdown | `docs/map/features.md` |
| Shared components, props, usage patterns | `docs/map/components.md` |
| Every service hook, HTTP verb, endpoint | `docs/map/services.md` |
| Hooks, utils, types, constants | `docs/map/hooks-utils-types.md` |
| Service layer rules | `docs/SERVICE_LAYER.md` |
| Component folder rules (see its status note) | `docs/COMPONENT_STRUCTURE.md` |
| Design tokens and visual rules | `docs/design-guideline.md` |
| API contract | `docs/api_endpoints.md`, `docs/PUBLIC_API_ENDPOINTS.md` |
| Roles / RBAC | `docs/rbac_system.md` |
| Bracket rules | `docs/bracket_wiring_rules.md` |
| Infinite-scroll selects | `docs/select-infinite-scroll.md` |

The map (`docs/map/`) is hand-verified at commit `9d281bd`. When you change structure (routes, services, shared components), update the matching map file in the same PR.
