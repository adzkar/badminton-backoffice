# Component Folder & Infrastructure Guide

> **Status note (2026-12-10):** This is the intended convention, but the code differs in places: folders under `src/components/` are camelCase (`dataList`, `emptyData`, `loadingAnimation`), several folders have no `index.ts` barrel, and examples such as `Drawer` do not exist. For what exists today see `docs/map/components.md`.

This document defines the folder layout, file responsibilities, and naming rules for every component in this project. Contributors and coding agents must follow these conventions exactly when creating, editing, or moving files.

---

## 1. Component Folder Layout

Every UI component lives in its own folder under the component library root. The folder name is the component name in PascalCase.

```
src/components/
└── Drawer/
    ├── Drawer.tsx        ← component implementation
    ├── index.css         ← animation keyframes and classes only (if animated)
    └── index.ts          ← re-export barrel
```

### Rules

- **One component per folder.** Sub-components that are not exported externally live in the same folder with a descriptive name (e.g. `DrawerHeader.tsx`).
- **The barrel file is always `index.ts`**, never `index.tsx`. It only re-exports — no logic.
- **`index.css` exists only when the component has CSS animations.** Do not create it for purely static components.
- **No `__tests__` folders inside component folders.** Tests live separately (see Section 5).

---

## 2. File Responsibilities

### `ComponentName.tsx`

The sole implementation file. Contains:

- The props interface (`interface ComponentNameProps { ... }`)
- The component function (`export const ComponentName = (props: ...) => { ... }`)
- Any sub-components that are not re-exported (e.g. `DrawerHeader`)
- Local constants (e.g. `EASE_OUT_DURATION`)
- The `import './index.css'` statement, if the component is animated

Does **not** contain:

- Raw keyframe CSS — that lives in `index.css`
- Unrelated utility functions — those live in `utils.ts` files at a higher scope
- Default exports

### `index.css`

Present only for animated components. Contains **only**:

- `:root` block with the CSS custom property for animation duration
- `@keyframes` definitions
- Animation base classes and entrance/exit classes

Does **not** contain:

- Layout styles
- Color overrides
- Anything a Tailwind class could handle

### `index.ts`

The public surface of the component. Re-exports the component and its props type:

```typescript
export { Drawer } from "./Drawer";
export type { DrawerProps } from "./Drawer";
```

- Always re-export the props interface alongside the component.
- Named exports only — never `export { default }`.

---

## 3. Naming Conventions

| Thing               | Convention                                                                       | Example                                         |
| ------------------- | -------------------------------------------------------------------------------- | ----------------------------------------------- |
| Component folder    | PascalCase                                                                       | `Drawer/`, `DatePicker/`                        |
| Component file      | PascalCase, matches folder                                                       | `Drawer.tsx`                                    |
| Props interface     | `{ComponentName}Props`                                                           | `DrawerProps`                                   |
| CSS custom property | `--{kebab-component-name}-duration`                                              | `--drawer-duration`                             |
| Keyframe name       | `{camelComponentName}{In\|Out}{Position?}`                                       | `drawerSlideInRight`                            |
| CSS base class      | `.{kebab-component-name}-base`                                                   | `.drawer-panel`                                 |
| CSS entrance class  | `.{kebab-component-name}-panel` or `.{kebab-component-name}-enter-{position}`    | `.drawer-panel`, `.drawer-panel-enter-right`    |
| CSS exit class      | `.{kebab-component-name}-panel-out` or `.{kebab-component-name}-exit-{position}` | `.drawer-panel-out`, `.drawer-panel-exit-right` |
| Duration constant   | `SCREAMING_SNAKE_CASE`                                                           | `DRAWER_DURATION`                               |

> ❌ Never use vendor-style prefixes (e.g. `nd-`, `ui-`) in CSS tokens or class names.

---

## 4. Multi-File Components

When a component is visually complex, split it into focused sub-files within the same folder:

```
WeekView/
├── WeekView.tsx               ← root component, composes the others
├── WeekViewAllDayEvent.tsx    ← all-day row sub-component
├── WeekViewTimedEvent.tsx     ← timed event block sub-component
├── WeekViewGrid.tsx           ← background grid lines
├── index.css                  ← animations if any
├── index.ts                   ← re-exports WeekView only (sub-components are internal)
└── utils.ts                   ← layout helpers (getEventPosition, computeColumns, etc.)
```

### Rules for multi-file components

- **Only the root component is re-exported** from `index.ts`. Sub-components are internal — do not add them to the barrel.
- **Pure layout helpers go in `utils.ts`** inside the folder. Never define them inline inside the component body.
- **Each sub-component owns its own `useMemo` for layout derivation.** The parent must not compute layout on behalf of a child.
- Sub-component filenames are prefixed with the parent name: `WeekViewAllDayEvent.tsx`, not `AllDayEvent.tsx`.

---

## 5. Hooks

Custom hooks live in a top-level `hooks/` directory, not inside component folders:

```
src/hooks/
├── useScreenSize.ts
├── useDebounce.ts
└── useClickOutside.ts
```

- Filename is camelCase prefixed with `use`: `useScreenSize.ts`
- Each hook is its own file — do not bundle multiple hooks into one file
- Exported as a named export only

---

## 6. Utilities

Shared pure functions live in a top-level `utils/` directory. Component-local helpers live in a `utils.ts` file inside the component folder.

```
src/utils/
├── date.ts          ← date helpers shared across features
├── format.ts        ← formatting (currency, numbers, strings)
└── color.ts         ← color assignment, hash utilities
```

```
WeekView/
└── utils.ts         ← layout helpers used only by WeekView sub-components
```

- All functions are named exports — no default exports.
- Never define reusable utility functions inside a component body.

---

## 7. Stylesheet Scope

| File                                 | What goes here                                          |
| ------------------------------------ | ------------------------------------------------------- |
| `src/index.css` or global stylesheet | CSS resets, global tokens, base typography              |
| `ComponentName/index.css`            | Keyframes and animation classes for that component only |
| Tailwind classes (inline)            | All layout, color, spacing, and state styles            |

There is no shared `animations.css`. Each animated component fully owns its keyframes and classes. Class names are namespaced by component to avoid collisions (`.drawer-*`, `.popover-*`, etc.).

---

## 8. Portal-Rendered Components

Components that use `createPortal` (modals, drawers, tooltips, popovers, action bars) must:

- Still live in their own component folder under the component library root.
- Import and own their `index.css` — the portal target (`document.body`) does not affect where the CSS is defined.
- Apply a unique `id` to the portal root element using the `name` prop pattern: `id={\`${name}-drawer\`}`.

---

## 9. Icon Usage

Icons use UnoCSS icon classes from the Remix Icon set (`i-ri-*`). Never import SVG files for icons.

```tsx
// ❌ Bad
import CloseIcon from '@/assets/close.svg';
<CloseIcon />

// ✅ Good
<span className="i-ri-close-line" />
```

---

## 10. Feature Folder Layout

Business features live under `src/features/`. Every feature is divided into sub-features, each of which maps to a distinct page or workflow.

```
src/features/
└── {feature_name}/
    ├── components/               ← shared components across all sub-features
    │   ├── FeatureSharedCard.tsx
    │   └── index.ts
    ├── {sub_feature}/
    │   ├── {SubFeatureName}Page.tsx   ← page-level component (the route entry point)
    │   ├── {SubFeatureName}Form.tsx   ← form, if the page has one
    │   └── {SubFeatureName}Table.tsx  ← table/list, if the page has one
    └── {another_sub_feature}/
        └── {AnotherSubFeatureName}Page.tsx
```

**Concrete example — payment feature:**

```
src/features/
└── payment/
    ├── components/
    │   ├── PaymentStatusBadge.tsx
    │   └── index.ts
    ├── disbursement/
    │   ├── DisbursementPage.tsx
    │   ├── DisbursementForm.tsx
    │   └── DisbursementTable.tsx
    └── activate/
        ├── ActivatePage.tsx
        └── ActivateForm.tsx
```

### Rules

- **`components/`** at the feature level holds only components shared by two or more sub-features within that feature. If a component is only used by one sub-feature, it lives inside that sub-feature folder directly.
- **Sub-feature folders are flat** — no nested `components/` or `hooks/` inside them. If a sub-feature grows complex enough to need that, it should be promoted to its own feature.
- **Page component filenames** always end in `Page`: `DisbursementPage.tsx`.
- **Form component filenames** always end in `Form`: `DisbursementForm.tsx`.
- **No barrel `index.ts`** inside sub-feature folders — import directly from the file.
- Feature-level `components/index.ts` re-exports all shared components in the feature.
- Never import from one feature's internals into another feature. Cross-feature shared UI goes in `src/components/`.

---

## 11. TanStack Router — File-Based Routing

Routes live in `src/routes/`. The route tree is auto-generated by TanStack Router's Vite plugin — never hand-edit the generated file.

```
src/routes/
├── __root.tsx                         ← root layout (providers, shell)
├── _authenticated.tsx                 ← authenticated layout guard
├── _authenticated/
│   ├── payment/
│   │   ├── _layout.tsx                ← payment layout (nav, breadcrumbs)
│   │   ├── disbursement/
│   │   │   ├── index.tsx              ← /payment/disbursement
│   │   │   └── $id.tsx                ← /payment/disbursement/:id
│   │   └── activate/
│   │       └── index.tsx              ← /payment/activate
│   └── settings/
│       └── index.tsx
└── index.tsx                          ← / (root redirect or landing)
```

### File naming rules

| File                 | Purpose                                                          |
| -------------------- | ---------------------------------------------------------------- |
| `__root.tsx`         | Root layout, rendered on every route                             |
| `_layout.tsx`        | Nested layout for a route segment; does not create a URL segment |
| `index.tsx`          | Index route for the current segment                              |
| `$paramName.tsx`     | Dynamic segment (e.g. `$id.tsx` → `:id`)                         |
| `_authenticated.tsx` | Pathless layout route — wraps child routes in an auth guard      |

### Route file contents

Each route file exports exactly one thing: the route definition created with `createFileRoute`. The actual page UI lives in the feature folder and is imported here.

```typescript
// src/routes/_authenticated/payment/disbursement/index.tsx
import { createFileRoute } from "@tanstack/react-router";
import { DisbursementPage } from "@/features/payment/disbursement/DisbursementPage";

export const Route = createFileRoute("/_authenticated/payment/disbursement/")({
  component: DisbursementPage,
});
```

### Rules

- **Route files contain no JSX of their own.** They import the page component from `src/features/` and assign it to `component`.
- **Route-level data loading** (`loader`) lives in the route file, not in the page component.
- **Search params** are validated with a schema in the route file using `validateSearch`. Never read raw `useSearch()` output without validation.
- **Navigation** always uses `<Link>` or `useNavigate()` from `@tanstack/react-router` — never a plain `<a>` tag for internal links.
- **Path params** are typed via `Route.useParams()` inside the page component — never cast manually.

```typescript
// ✅ Good — typed params from the route
const { id } = Route.useParams();

// ❌ Bad — accessing params from a generic hook with a manual cast
const { id } = useParams() as { id: string };
```

---

## 12. TanStack Form

The project uses TanStack Form for all form state management. There is no shared top-level `<Form>` wrapper component — `form.Field` is wired directly in each feature. Shared field components (`Input`, `Select`, `Switch`, etc.) from `src/components/` are used as the `children` render prop of `form.Field`.

### Form instance

Create the form instance at the top of the page or form component with `useForm`:

```typescript
import { useForm } from "@tanstack/react-form";

const form = useForm({
  defaultValues: {
    amount: 0,
    recipientId: "",
  },
  onSubmit: async ({ value }) => {
    await submitDisbursement(value);
  },
});
```

- `defaultValues` must always be fully typed — never use `as any` or partial objects.
- `onSubmit` is the only place mutation calls are made from a form. Never call mutations inside `onChange` or `onBlur`.

### Field wiring

Use `form.Field` with a render prop. Pass the field's `state` and `handleChange`/`handleBlur` into the shared component:

```typescript
<form.Field
  name="amount"
  validators={{ onChange: FormRules.required() }}
>
  {field => (
    <NumberInput
      label="Amount"
      value={field.state.value}
      onChange={field.handleChange}
      onBlur={field.handleBlur}
      errorMessage={field.state.meta.errors[0]}
    />
  )}
</form.Field>
```

- `name` must exactly match a key in `defaultValues` — TypeScript will error otherwise.
- Validation rules come from `FormRules` / `ruleCheckers` — never write inline validator functions.
- `errorMessage` always reads from `field.state.meta.errors[0]`.

### Array fields

Use `form.Field` with `name="fieldName[${index}]"` notation for per-item fields inside a list:

```typescript
{fields.map((_, index) => (
  <form.Field key={index} name={`items[${index}].name`}>
    {field => (
      <Input
        value={field.state.value}
        onChange={field.handleChange}
        onBlur={field.handleBlur}
        errorMessage={field.state.meta.errors[0]}
      />
    )}
  </form.Field>
))}
```

### Submission

The `<form>` element always calls `form.handleSubmit` inline on `onSubmit`. Never extract it into a named wrapper function and never type the event as `React.FormEvent<HTMLFormElement>` (deprecated):

```typescript
// ✅ Good
<form
  onSubmit={(e) => {
    e.preventDefault();
    form.handleSubmit();
  }}
>

// ❌ Bad — extracted wrapper with deprecated React.FormEvent
const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  form.handleSubmit();
};
<form onSubmit={handleSubmit}>

// ❌ Bad — calling from button
<button onClick={() => form.handleSubmit()}>Submit</button>
```

### Rules summary

- One `useForm` instance per form component — never share a form instance across components via context or props.
- All validation through `FormRules` — no inline validator functions.
- Mutations only in `onSubmit` — not in field event handlers.
- Never call `form.validateField` inside `onChangeAsync` — call it from the UI `onChange` handler to avoid mutual recursion.

---

## 13. React Query — Services

All server state (fetching, mutations, cache management) is handled by React Query. Service files live in `src/services/`.

```
src/services/
└── {service_name}/
    ├── index.ts                  ← query keys + shared typings for this service
    ├── use{ReqName}.ts           ← one file per query or mutation hook
    └── use{ReqName}.ts
```

**Concrete example — disbursement service:**

```
src/services/
└── disbursement/
    ├── index.ts
    ├── useDisbursements.ts       ← list query
    ├── useDisbursement.ts        ← single-item query
    ├── useCreateDisbursement.ts  ← create mutation
    └── useUpdateDisbursement.ts  ← update mutation
```

### `index.ts` — query keys and typings

The `index.ts` file for each service exports:

1. A `queryKeys` object using the factory pattern for cache key consistency.
2. TypeScript types for the service's request and response shapes.

```typescript
// src/services/disbursement/index.ts
// Re-export types from src/types/ — never redeclare them here
export type {
  Disbursement,
  CreateDisbursementPayload,
  DisbursementListParams,
} from "@/types/disbursement/type";

import type { DisbursementListParams } from "@/types/disbursement/type";

export const disbursementKeys = {
  all: ["disbursements"] as const,
  lists: () => [...disbursementKeys.all, "list"] as const,
  list: (params: DisbursementListParams) =>
    [...disbursementKeys.lists(), params] as const,
  details: () => [...disbursementKeys.all, "detail"] as const,
  detail: (id: string) => [...disbursementKeys.details(), id] as const,
};
```

### Hook files — queries

```typescript
// src/services/disbursement/useDisbursements.ts
import { useQuery } from "@tanstack/react-query";
import { disbursementKeys } from ".";
import type { Disbursement } from ".";

const fetchDisbursements = async (): Promise<Disbursement[]> => {
  const res = await fetch("/api/disbursements");
  return res.json();
};

/**
 * Fetches the full list of disbursements.
 */
export const useDisbursements = () => {
  return useQuery({
    queryKey: disbursementKeys.lists(),
    queryFn: fetchDisbursements,
  });
};
```

### Hook files — mutations

```typescript
// src/services/disbursement/useCreateDisbursement.ts
import { useMutation } from "@tanstack/react-query";
import type {
  CreateDisbursementPayload,
  Disbursement,
} from "@/types/disbursement";

const createDisbursement = async (
  payload: CreateDisbursementPayload,
): Promise<Disbursement> => {
  const res = await fetch("/api/disbursements", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return res.json();
};

/**
 * Creates a new disbursement.
 * Note: Cache invalidation should be handled at the component/feature layer.
 */
export const useCreateDisbursement = () => {
  return useMutation({
    mutationFn: createDisbursement,
  });
};
```

### Cache Invalidation Pattern

Cache invalidation lives at the **component/feature layer**, not in the service hook:

```typescript
// src/features/disbursement/CreateDisbursementForm.tsx
import { useQueryClient } from "@tanstack/react-query";
import { useCreateDisbursement } from "@/services/disbursement";
import { queryKeys } from "@/services/disbursement/queryKeys";

export const CreateDisbursementForm = () => {
  const queryClient = useQueryClient();
  const createDisbursement = useCreateDisbursement();

  const handleSubmit = async (payload: CreateDisbursementPayload) => {
    await createDisbursement.mutateAsync(payload);
    // Invalidate cache after successful mutation
    queryClient.invalidateQueries({ queryKey: queryKeys.getDisbursements() });
  };

  return <form onSubmit={handleSubmit}>...</form>;
};
```

### Rules

- **One hook per file** — never export two `useQuery`/`useMutation` calls from the same file.
- **Query keys always come from the `queryKeys` factory** in `queryKeys.ts` — never hardcode string arrays at the call site.
- **Types always live in `src/types/{domain}.ts`** — never define response types inline inside a hook file.
- **Fetch functions are defined inside the hook file**, not imported from a separate API client module (unless a shared HTTP client instance is needed, in which case it lives in `src/services/utils.ts`).
- **Cache invalidation lives at the component/feature layer** — use `queryClient.invalidateQueries()` in the component's `onSubmit` after calling `mutateAsync`, not in the hook's `onSuccess`.
- Never call a mutation hook directly inside a form's `onSubmit`. The form's `onSubmit` calls the mutation's `mutateAsync`, which is returned from the hook.

---

## 14. Types

All TypeScript types for a service (query params, request payloads, response shapes) live in `src/types/{service_name}/type.ts`.

```
src/types/
└── {service_name}/
    └── type.ts
```

**Concrete example:**

```
src/types/
├── disbursement/
│   └── type.ts     ← Disbursement, CreateDisbursementPayload, DisbursementListParams, etc.
├── auth/
│   └── type.ts     ← User, LoginPayload, SessionResponse, etc.
└── calendar/
    └── type.ts     ← CalendarEvent, CalendarSlot, CronofyTokenResponse, etc.
```

Each `type.ts` file exports only types — no runtime values, no functions:

```typescript
// src/types/disbursement/type.ts

export type Disbursement = {
  id: string;
  amount: number;
  recipientId: string;
  status: "pending" | "completed" | "failed";
};

export type CreateDisbursementPayload = Omit<Disbursement, "id" | "status">;

export type DisbursementListParams = {
  page: number;
  pageSize: number;
  status?: Disbursement["status"];
};
```

### Rules

- **One `type.ts` per service** — never split a service's types across multiple files inside its folder.
- **Component prop types live in the component file** — never in `src/types/`.
- **No runtime values** — `type.ts` contains only `type` and `interface` declarations. Constants, enums with values, and functions do not belong here.
- All exports are named — never `export default`.
- Always use `import type` when importing from `src/types/` since these are type-only imports.

```typescript
// ✅ Good
import type { Disbursement } from "@/types/disbursement/type";

// ❌ Bad
import { Disbursement } from "@/types/disbursement/type";
```

The service's `index.ts` in `src/services/{service_name}/` imports and re-uses these types — it does not redeclare them:

```typescript
// src/services/disbursement/index.ts
export type {
  Disbursement,
  DisbursementListParams,
} from "@/types/disbursement/type";

export const disbursementKeys = {
  all: ["disbursements"] as const,
  lists: () => [...disbursementKeys.all, "list"] as const,
  list: (params: DisbursementListParams) =>
    [...disbursementKeys.lists(), params] as const,
  details: () => [...disbursementKeys.all, "detail"] as const,
  detail: (id: string) => [...disbursementKeys.details(), id] as const,
};
```

---

## 15. Tailwind — Color Usage

All colors must come from the Tailwind config palette. Never use arbitrary hex values, `style={{ color: '...' }}`, or hardcoded color strings for static UI colors.

```typescript
// ❌ Bad — arbitrary hex in a Tailwind class
<div className="bg-[#2563eb]" />

// ❌ Bad — inline style for a static color
<div style={{ backgroundColor: '#2563eb' }} />

// ✅ Good — Tailwind palette token
<div className="bg-blue-600" />
```

### Dynamic colors (runtime values)

The **only** exception is when a color value comes from data at runtime (e.g. a user-assigned event color). In that case `style={{}}` is required because Tailwind JIT cannot generate classes from runtime strings. Always use a named constant as the fallback — never a hardcoded hex string:

```typescript
// ❌ Bad — hardcoded hex fallback
<div style={{ backgroundColor: event.color ?? '#2563eb' }} />

// ✅ Good — named constant fallback from the Tailwind config or a constants file
import { COLORS } from '@/utils/color';
<div style={{ backgroundColor: event.color ?? COLORS.blue }} />
```

### Extending the palette

If a color is needed that doesn't exist in the default Tailwind palette, it must be added to `tailwind.config.ts` under `theme.extend.colors` — never used as a one-off arbitrary value.

```typescript
// tailwind.config.ts
export default {
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eff6ff",
          500: "#2563eb",
          900: "#1e3a8a",
        },
      },
    },
  },
};
```

Once added to the config, use it as a normal Tailwind class: `bg-brand-500`, `text-brand-50`.

### Rules summary

- Static colors → Tailwind class only.
- Dynamic/runtime colors → `style={{}}` with a named constant fallback.
- New colors → extend `tailwind.config.ts`, never use one-off arbitrary values.
- Never mix a Tailwind color class and an inline `style` color on the same property.

---

## 16. Full Directory Map

```
src/
├── components/                        ← shared component library
│   └── {ComponentName}/
│       ├── {ComponentName}.tsx
│       ├── index.css                  ← only if animated
│       └── index.ts
├── features/                          ← business features
│   └── {feature_name}/
│       ├── components/                ← shared within this feature only
│       │   └── index.ts
│       └── {sub_feature}/
│           ├── {SubFeatureName}Page.tsx
│           ├── {SubFeatureName}Form.tsx
│           └── {SubFeatureName}Table.tsx
├── routes/                            ← TanStack Router file-based routes
│   ├── __root.tsx
│   ├── _authenticated.tsx
│   └── _authenticated/
│       └── {feature}/
│           ├── _layout.tsx
│           └── {sub_feature}/
│               └── index.tsx
├── services/                          ← React Query hooks + API types
│   └── {service_name}/
│       ├── index.ts                   ← query keys + typings
│       └── use{ReqName}.ts
├── hooks/                             ← shared custom hooks
│   └── use{HookName}.ts
├── types/                             ← service-scoped domain types
│   └── {service_name}/
│       └── type.ts                    ← query params, request payloads, response shapes
└── utils/                             ← shared pure utilities
    └── {domain}.ts
```

---

## 17. New Feature Checklist

When scaffolding a new feature or sub-feature, verify all of the following:

- [ ] Feature folder created at `src/features/{feature_name}/`
- [ ] Sub-feature folder created at `src/features/{feature_name}/{sub_feature}/`
- [ ] Page component named `{SubFeatureName}Page.tsx` with a named export
- [ ] Shared feature components in `src/features/{feature_name}/components/` with an `index.ts` barrel
- [ ] Route file created at the correct path under `src/routes/`
- [ ] Route file imports the page component and assigns it to `component` — no JSX in the route file
- [ ] Service folder created at `src/services/{service_name}/` with `index.ts` (query keys + types)
- [ ] One hook file per query or mutation under `src/services/{service_name}/`
- [ ] Shared domain types in `src/types/` if used across features or services
- [ ] All colors use Tailwind palette tokens — no arbitrary hex values
- [ ] Dynamic runtime colors use `style={{}}` with a named constant fallback
- [ ] No default exports anywhere

---

## 18. New Component Checklist

When creating a new component, verify all of the following before committing:

- [ ] Folder created under `src/components/` with PascalCase name
- [ ] `ComponentName.tsx` contains the implementation with a named export
- [ ] Props declared as a named `interface ComponentNameProps`
- [ ] `index.ts` barrel re-exports the component and its props type
- [ ] `index.css` created only if the component has animations
- [ ] If animated: CSS custom property, keyframes, and classes follow naming conventions
- [ ] If animated: `EASE_OUT_DURATION` constant matches the CSS duration value
- [ ] Sub-components prefixed with parent name; not re-exported from `index.ts`
- [ ] Layout helpers extracted to `utils.ts`, not defined inline in the component body
- [ ] No default exports anywhere in the folder
- [ ] JSDoc comment on the exported component and any exported utilities

---

## 19. Existing Component Discovery Checklist

**Before using any native HTML form element or UI pattern, check if a wrapped component already exists.**

### The Rule

Always prefer existing components over native HTML elements. The project maintains wrapped versions of common form elements with consistent styling, accessibility, and behavior.

### Common Component Mappings

| Native HTML                                                              | Use This Component Instead        | Import Path                                                  |
| ------------------------------------------------------------------------ | --------------------------------- | ------------------------------------------------------------ |
| `<input type="text">`, `<input type="email">`, `<input type="password">` | `Input`                           | `@/components/input/Input`                                   |
| `<input type="number">`                                                  | `InputNumber`                     | `@/components/input/InputNumber`                             |
| `<input type="checkbox">`                                                | `Checkbox`                        | `@/components/input/Checkbox`                                |
| `<select>`                                                               | `Select`                          | `@/components/input/Select`                                  |
| `<button>`                                                               | `Button`                          | `@/components/button/Button`                                 |
| Native modal/overlay                                                     | `Popover`, `Drawer`               | `@/components/popover/Popover`, `@/components/drawer/Drawer` |
| Text elements                                                            | `Paragraph`, `Caption`, `Heading` | `@/components/text/Paragraph`, etc.                          |

### Verification Steps

Before implementing any UI element, follow this checklist:

- [ ] **Search `src/components/`** — List folders to see if a component exists for your use case
- [ ] **Check the `input` folder** — Many form controls live in `src/components/input/` (Checkbox, Select, etc.)
- [ ] **Read the component's `type.ts`** — Understand the props interface before usage
- [ ] **Never assume absence** — The component may exist with a different name than expected

### Anti-Patterns to Avoid

```tsx
// ❌ BAD: Using native checkbox
<input
  type="checkbox"
  checked={value}
  onChange={(e) => setValue(e.target.checked)}
/>

// ✅ GOOD: Using the existing Checkbox component
<Checkbox
  id="rememberMe"
  label="Remember me"
  checked={value}
  onChecked={(value) => setValue(value)}
/>
```

```tsx
// ❌ BAD: Using native button with custom styling
<button className="custom-btn">Submit</button>

// ✅ GOOD: Using the existing Button component
<Button variant="filled" color="primary">Submit</Button>
```

### Reminder

> When in doubt, **ask** or **search** before implementing. Duplicating existing component functionality creates inconsistency and maintenance burden.

---

## 20. Form Validation Pattern

This project uses a three-layer validation system on top of TanStack Form. Every field follows the same wiring. Do **not** write inline validation logic — use this pattern exactly.

### The three layers

| Layer              | File                                    | Role                                                                                             |
| ------------------ | --------------------------------------- | ------------------------------------------------------------------------------------------------ |
| **Rules registry** | `src/types/form.d.ts`                   | Union type `FormRules` enumerating all valid rule names                                          |
| **Rule executor**  | `src/utils/form.ts` → `validator()`     | Pure function: runs rules in order, returns the first failing rule key                           |
| **Error renderer** | `src/components/form/FormValidator.tsx` | Render-prop component: maps a failing rule key to a human-readable string, passes it to children |

### Step 1 — declare the form values interface

Define the shape inline in the form component file. Never put form value types in `src/types/`.

```typescript
interface LoginFormValues {
  email: string;
  password: string;
  rememberMe: boolean;
}
```

### Step 2 — create the form instance

```typescript
import { useForm } from "@tanstack/react-form";

const form = useForm({
  defaultValues: {
    email: "",
    password: "",
    rememberMe: false,
  } as LoginFormValues,
  onSubmit: async ({ value }) => {
    await login({ email: value.email, password: value.password });
  },
});
```

### Step 3 — wire a validated field

Wrap every `form.Field` that needs validation in `FormValidator`. The render-prop chain is:

```
form.Field (TanStack)
  └── FormValidator (error resolver)
        └── Input / Select / ... (UI component)
```

```typescript
import { validator } from "@/utils/form";
import { FormRules } from "@/types/form";
import FormValidator from "@/components/form/FormValidator";

<form.Field
  name="email"
  validators={{
    onChange: (e) => validator(e.value, ["required", "invalidEmail"]),
  }}
  children={(field) => (
    <FormValidator
      validationKey={field.state.meta.errors.join(",") as FormRules}
      fieldAPI={field}
    >
      {(errorText) => (
        <Input
          name={field.name}
          label="Email"
          type="email"
          value={field.state.value}
          onChange={(e) => field.handleChange(e.target.value)}
          error={errorText}
        />
      )}
    </FormValidator>
  )}
/>
```

Key points:

- `validators.onChange` calls `validator(value, rules[])` — returns the first failing `FormRules` key, or `undefined` if valid.
- `validationKey` is `field.state.meta.errors.join(",") as FormRules` — always cast this way; the join is safe because only one rule can fail at a time.
- `fieldAPI={field}` gives `FormValidator` access to `isTouched` / `isValid` so it only shows errors after the user has interacted with the field.
- The `children` render prop receives `errorText: string` (empty string when no error) — pass it directly to the `error` prop of the input component.

### Step 4 — available rules

All valid rule names are declared in `src/types/form.d.ts`:

```typescript
type FormRules =
  | "required"
  | "maxLength"
  | "minLength"
  | "containsUrl"
  | "containsHtmlOrScript"
  | "containsSuspiciousPattern"
  | "containsDisallowedCharacters"
  | "invalidEmail";
```

Rules are checked **in the order you pass them** to `validator()`. The first failing rule is returned — subsequent rules are not evaluated.

For length rules, pass options as the third argument:

```typescript
validators={{
  onChange: (e) => validator(e.value, ["required", "minLength", "maxLength"], {
    minLength: 3,
    maxLength: 100,
  }),
}}
```

### Number fields

When a form field holds a `number` value, always use `InputNumber` instead of `Input`. It accepts `value: number` and `onChange: (value: number) => void` directly — no `String()`/`Number()` conversions needed at the call site. The component handles locale-formatted display (`1.000.000`) internally while keeping the state as a plain number.

```typescript
import { InputNumber } from "@/components/input/InputNumber";

<form.Field
  name="registration_fee"
  validators={{ onChange: (e) => validator(String(e.value), ["required"]) }}
  children={(field) => (
    <FormValidator
      validationKey={field.state.meta.errors.join(",") as FormRules}
      fieldAPI={field}
    >
      {(errorText) => (
        <InputNumber
          name={field.name}
          value={field.state.value ?? 0}
          onChange={(value) => field.handleChange(value)}
          label="Registration Fee"
          placeholder="0"
          direction="row"
          error={errorText}
        />
      )}
    </FormValidator>
  )}
/>
```

- ❌ Never use `<Input type="number">` or `<input type="number">` for numeric form fields.
- ✅ `validator()` still requires a string — pass `String(e.value)` in `validators.onChange`.

### Step 5 — password fields

Password fields use a dedicated `PasswordFormValidator` instead of the generic one. It owns its own rule map and renders `PasswordInput` internally:

```typescript
import { passwordValidator } from "@/utils/form";
import { PasswordFormValidator } from "@/components/form/PasswordFormValidator";

<form.Field
  name="password"
  validators={{
    onChange: (e) => passwordValidator(e.value),
  }}
  children={(field) => (
    <PasswordFormValidator
      validationKey={field.state.meta.errors.join(",") as PasswordRules}
      fieldAPI={field}
      name={field.name}
      value={field.state.value}
      onChange={(value) => field.handleChange(value)}
    />
  )}
/>
```

`PasswordRules` covers: `required`, `minLength`, `containLetter`, `containLowercase`, `containUppercase`, `containNumber`, `containSpecialCharacter`.

### Step 6 — submit wiring

Always attach submission to the `<form>` element's `onSubmit`, never to a button `onClick`:

```typescript
const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  form.handleSubmit();
};

<form onSubmit={handleSubmit}>
  {/* fields */}
  <form.Subscribe
    selector={(state) => [state.canSubmit, state.isSubmitting]}
    children={([canSubmit, isSubmitting]) => (
      <Button
        type="submit"
        disabled={!canSubmit}
        isLoading={isSubmitting}
      >
        Submit
      </Button>
    )}
  />
</form>
```

Use `form.Subscribe` to gate the submit button on `canSubmit` and `isSubmitting` — never read `form.state` directly outside a subscriber.

### Rules summary

- ❌ Never write inline validator functions inside `validators.onChange` — always call `validator()` or `passwordValidator()`.
- ❌ Never skip `FormValidator` to render errors manually — the touch/valid guard lives inside it.
- ❌ Never cast `field.state.meta.errors[0]` directly to a display string — that bypasses the human-readable message map.
- ✅ To add a new rule, add it to `FormRules` in `src/types/form.d.ts`, implement it in `ruleCheckers` in `src/utils/form.ts`, and add its message in `FormValidator.tsx`.
- ✅ `options` (`minLength`, `maxLength`, `disallowedCharacters`) are passed as the third argument to `validator()` and forwarded to `FormValidator` via its `options` prop when the error message needs to embed the value.
