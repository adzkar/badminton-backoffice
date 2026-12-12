# Badminton Backoffice

A backoffice web application for managing badminton operations, built with React 19, TypeScript, Vite, and TanStack libraries.

## Tech Stack

| Layer        | Library                        |
| ------------ | ------------------------------ |
| Framework    | React 19                       |
| Language     | TypeScript 5.8                 |
| Build tool   | Vite 6                         |
| Routing      | TanStack Router (file-based)   |
| Server state | TanStack Query                 |
| Forms        | TanStack Form                  |
| Styling      | Tailwind CSS v4                |
| Icons        | UnoCSS / Remix Icon (`i-ri-*`) |
| Linter       | oxlint                         |
| Formatter    | oxfmt                          |
| Git hooks    | Husky                          |

## Getting Started

### Prerequisites

- Node.js >= 20
- npm >= 10

### Install dependencies

```bash
npm install
```

### Start development server

```bash
npm run dev
```

### Build for production

```bash
npm run build
```

### Preview production build

```bash
npm run preview
```

## Deploying

Production is deployed to Netlify by `.github/workflows/deploy.yml` only when a release tag is pushed. Netlify's own automatic builds (including PR Deploy Previews) are turned off.

```bash
npm run release -- minor   # or patch | major | x.y.z
```

`scripts/release.sh` must run on a clean, up-to-date `master`. It checks type-check, lint and format, bumps `package.json` and `package-lock.json`, commits, creates the tag and asks before pushing. The workflow fails if the tag does not match `package.json`.

The workflow needs these repository secrets: `NETLIFY_AUTH_TOKEN`, `NETLIFY_SITE_ID`, `VITE_API_BASE_URL`, `VITE_PUBLIC_APP_BASE_URL`.

## Scripts

| Command                | Description                         |
| ---------------------- | ----------------------------------- |
| `npm run dev`          | Start Vite dev server               |
| `npm run build`        | Type-check and build for production |
| `npm run preview`      | Preview production build locally    |
| `npm run lint`         | Run oxlint on `src/`                |
| `npm run format`       | Auto-format `src/` with oxfmt       |
| `npm run format:check` | Check formatting without writing    |

## Project Structure

```
src/
├── components/       # Shared UI component library
│   ├── button/
│   ├── chip/
│   ├── input/        # All form inputs (Input, Select, DatePicker, etc.)
│   ├── loadingAnimation/
│   ├── popover/
│   ├── text/
│   └── tooltip/
├── constants/        # App-wide constants
├── features/         # Feature modules (page components, forms, tables)
├── hooks/            # Custom React hooks
├── routes/           # TanStack Router file-based routes
├── services/         # React Query hooks and query key factories
├── types/            # Shared TypeScript types and interfaces
└── utils/            # Pure utility functions (date, array, ripple, etc.)
```

## Documentation

| Document                                                        | Purpose                                 |
| --------------------------------------------------------------- | --------------------------------------- |
| [`COMPONENT_STRUCTURE.md`](docs/COMPONENT_STRUCTURE.md)         | Component folder layout and conventions |
| [`SERVICE_LAYER.md`](docs/SERVICE_LAYER.md)                     | React Query service layer patterns      |
| [`api_endpoints.md`](docs/api_endpoints.md)                     | Full API endpoint specification         |
| [`implementation-progress.md`](docs/implementation-progress.md) | Track hook/feature/route implementation |
| [`design-guideline.md`](docs/design-guideline.md)               | Design system guidelines                |
| [`design-system-readme.md`](docs/design-system-readme.md)       | Design system overview                  |
| [`frontend_architecture.md`](docs/frontend_architecture.md)     | Frontend architecture decisions         |
| [`rbac_system.md`](docs/rbac_system.md)                         | Role-based access control system        |

## Component Library

All components follow the conventions in [`docs/COMPONENT_STRUCTURE.md`](docs/COMPONENT_STRUCTURE.md).

### Available components

**Text**

- `Caption`, `Paragraph`, `Title`, `Subtitle`

**Inputs**

- `Input`, `PasswordInput`, `SearchInput`, `TextAreaInput`
- `Checkbox`, `Radio`, `Switch`
- `Select`, `MultipleSelect`
- `SegmentedControl`
- `DatePicker`, `DateRangePicker`
- `TimePicker`

**Feedback / Overlay**

- `Popover`, `Tooltip`
- `LoadingAnimation`, `LoadingSpinner`, `Skeleton`

**Other**

- `Button`, `Chip`

### Key conventions

- **Named exports only** — no `export default` anywhere
- **`@/` path alias** — maps to `src/`, use instead of relative `../../` imports
- **Icons** — use UnoCSS Remix Icon classes: `<span className="i-ri-close-line" />`
- **No translation layer** — all UI strings are plain English literals

## Architecture Notes

- Routes live in `src/routes/` and contain **no JSX** — they import page components from `src/features/`
- Page data loading (`loader`) lives in the route file, not the page component
- Mutations are called **only** from `onSubmit`, never from button `onClick`
- Cache invalidation lives in the mutation hook's `onSuccess`, never in form submit handlers
- Component prop types are defined in the component file itself, not in `src/types/`

## Implementation Progress

Track API endpoint implementation across the full stack:

| Layer                     | Status   | Details                                                                  |
| ------------------------- | -------- | ------------------------------------------------------------------------ |
| **Service Layer** (hooks) | 86/87 ✅ | See [`docs/implementation-progress.md`](docs/implementation-progress.md) |
| **Feature Layer** (UI)    | 2/17 ✅  | Tournaments, Users fully implemented                                     |
| **Route Layer**           | 5/17 ✅  | Core routes active                                                       |

Run `/track-implementation` in Windsurf to regenerate the progress report.

## Linting & Formatting

The pre-commit hook (via Husky) runs both oxlint and oxfmt checks automatically. To fix before committing:

```bash
npm run lint      # must show 0 errors
npm run format    # auto-fix formatting
```
