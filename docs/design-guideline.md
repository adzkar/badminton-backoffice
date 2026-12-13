# Badminton Backoffice - Design Guideline

## Design Philosophy

The design draws inspiration from the badminton court itself — geometric precision, sharp contrasts, and dynamic energy. Like a bright indoor court with its light playing surface and crisp blue boundary lines, the interface combines professional clarity with vibrant accents.

### Core Principles

1. **Court-Inspired Clarity** — Light, airy surfaces with sharp, blue accents
2. **Shuttlecock Speed** — Quick, purposeful animations that feel responsive
3. **Net Geometry** — Grid-based layouts with clear hierarchy
4. **Match Focus** — Content takes center stage, chrome stays subtle

---

## Color System

### Primary Palette

| Token                  | Value     | Usage                                       |
| ---------------------- | --------- | ------------------------------------------- |
| `--color-bg-primary`   | `#fafaf9` | Main background (warm white)                |
| `--color-bg-secondary` | `#ffffff` | Card/section backgrounds                    |
| `--color-bg-tertiary`  | `#f5f5f4` | Elevated surfaces, inputs                   |
| `--color-accent`       | `#2563eb` | Primary accent (blue-600, court line color) |
| `--color-accent-hover` | `#3b82f6` | Accent hover state (blue-500)               |
| `--color-accent-dim`   | `#1d4ed8` | Muted accent (blue-700)                     |

### Neutral Scale

| Token                    | Value     | Usage                           |
| ------------------------ | --------- | ------------------------------- |
| `--color-text-primary`   | `#1c1917` | Primary text (stone-900)        |
| `--color-text-secondary` | `#57534e` | Secondary text (stone-600)      |
| `--color-text-tertiary`  | `#78716c` | Tertiary/muted text (stone-500) |
| `--color-border`         | `#e7e5e4` | Borders (stone-200)             |
| `--color-border-subtle`  | `#f5f5f4` | Subtle dividers (stone-100)     |

### Semantic Colors

| Token             | Value     | Usage                      |
| ----------------- | --------- | -------------------------- |
| `--color-success` | `#4ade80` | Success states (green-400) |
| `--color-warning` | `#fbbf24` | Warnings (amber-400)       |
| `--color-error`   | `#f87171` | Errors (red-400)           |
| `--color-info`    | `#60a5fa` | Info states (blue-400)     |

### Court Geometry Gradient

Background patterns feature subtle geometric overlays:

- Subtle radial gradients emanating from content focus points
- Very faint court-line patterns (1px lines at 10% opacity)
- Gradient overlays on cards: `linear-gradient(135deg, rgba(37,99,235,0.05) 0%, transparent 50%)`

---

## Typography

### Font Stack

```css
--font-display: "Plus Jakarta Sans", system-ui, sans-serif;
--font-body: "Plus Jakarta Sans", system-ui, sans-serif;
--font-mono: "JetBrains Mono", monospace;
```

### Type Scale

| Level      | Font              | Size            | Weight | Line Height | Letter Spacing |
| ---------- | ----------------- | --------------- | ------ | ----------- | -------------- |
| Display    | Plus Jakarta Sans | 3rem (48px)     | 400    | 1.1         | -0.02em        |
| H1         | Plus Jakarta Sans | 2.25rem (36px)  | 400    | 1.2         | -0.01em        |
| H2         | Plus Jakarta Sans | 1.5rem (24px)   | 700    | 1.3         | 0              |
| H3         | Plus Jakarta Sans | 1.25rem (20px)  | 600    | 1.4         | 0              |
| H4         | Plus Jakarta Sans | 1.125rem (18px) | 600    | 1.4         | 0              |
| Body Large | Plus Jakarta Sans | 1.125rem (18px) | 400    | 1.6         | 0              |
| Body       | Plus Jakarta Sans | 1rem (16px)     | 400    | 1.6         | 0              |
| Body Small | Plus Jakarta Sans | 0.875rem (14px) | 400    | 1.5         | 0              |
| Caption    | Plus Jakarta Sans | 0.75rem (12px)  | 500    | 1.4         | 0.02em         |
| Label      | Plus Jakarta Sans | 0.75rem (12px)  | 600    | 1.4         | 0.05em         |

### Mobile Type Scale

Used below `md` (768px); inputs and small buttons also use it up to `lg` (1024px). Tokens live in `src/styles/design-tokens.css`; desktop keeps the scale above.

| Token                   | Size            | Use                                    |
| ----------------------- | --------------- | -------------------------------------- |
| `--text-mobile-caption` | 0.875rem (14px) | Captions, secondary text on phones     |
| `--text-mobile-label`   | 0.875rem (14px) | Small button and label text            |
| `--text-mobile-body`    | 1rem (16px)     | Body text and inputs (avoids iOS zoom) |
| `--text-mobile-title`   | 1.25rem (20px)  | Page and dialog titles                 |

### Typography Patterns

- **Display/Headlines**: Use Plus Jakarta Sans for page titles and major section headers
- **Body Text**: Plus Jakarta Sans for all UI text, labels, and content
- **All Caps Labels**: Use for navigation, buttons, badges with increased letter-spacing (0.05em)
- **Numeric Data**: Use tabular figures for stats, scores, and tabular data

---

## Spacing System

Based on a 4px grid with court-line proportions:

| Token        | Value          |
| ------------ | -------------- |
| `--space-1`  | 0.25rem (4px)  |
| `--space-2`  | 0.5rem (8px)   |
| `--space-3`  | 0.75rem (12px) |
| `--space-4`  | 1rem (16px)    |
| `--space-5`  | 1.25rem (20px) |
| `--space-6`  | 1.5rem (24px)  |
| `--space-8`  | 2rem (32px)    |
| `--space-10` | 2.5rem (40px)  |
| `--space-12` | 3rem (48px)    |
| `--space-16` | 4rem (64px)    |
| `--space-20` | 5rem (80px)    |

### Layout Spacing

- **Page padding**: 1.5rem mobile, 2rem tablet, 3rem desktop
- **Section gaps**: 2rem mobile, 3rem desktop
- **Card padding**: 1.25rem mobile, 1.5rem desktop
- **Component internal spacing**: 1rem

---

## Border & Radius

| Token         | Value          | Usage                  |
| ------------- | -------------- | ---------------------- |
| `--radius-sm` | 0.375rem (6px) | Small elements, tags   |
| `--radius-md` | 0.5rem (8px)   | Buttons, inputs, cards |
| `--radius-lg` | 0.75rem (12px) | Large cards, modals    |
| `--radius-xl` | 1rem (16px)    | Featured cards, hero   |

### Borders

- Default border: 1px solid `var(--color-border)`
- Accent borders: 1px solid `var(--color-accent-dim)`
- Focus rings: 2px solid `var(--color-accent)` with 2px offset

---

## Shadows & Depth

| Token             | Value                                                                | Usage              |
| ----------------- | -------------------------------------------------------------------- | ------------------ |
| `--shadow-sm`     | `0 1px 2px 0 rgb(0 0 0 / 0.3)`                                       | Subtle elevation   |
| `--shadow-md`     | `0 4px 6px -1px rgb(0 0 0 / 0.4), 0 2px 4px -2px rgb(0 0 0 / 0.3)`   | Cards, dropdowns   |
| `--shadow-lg`     | `0 10px 15px -3px rgb(0 0 0 / 0.4), 0 4px 6px -4px rgb(0 0 0 / 0.3)` | Modals, popovers   |
| `--shadow-accent` | `0 0 20px -5px rgba(37, 99, 235, 0.3)`                               | Focus states, CTAs |
| `--shadow-inner`  | `inset 0 2px 4px 0 rgb(0 0 0 / 0.3)`                                 | Pressed states     |

---

## Animation & Motion

### Duration Scale

| Token                | Value | Usage                     |
| -------------------- | ----- | ------------------------- |
| `--duration-instant` | 100ms | Micro-interactions, hover |
| `--duration-fast`    | 150ms | Button states, toggles    |
| `--duration-normal`  | 250ms | Page transitions, modals  |
| `--duration-slow`    | 350ms | Complex animations        |
| `--duration-slower`  | 500ms | Page load sequences       |

### Easing Functions

| Token           | Value                               | Usage                |
| --------------- | ----------------------------------- | -------------------- |
| `--ease-out`    | `cubic-bezier(0, 0, 0.2, 1)`        | Exits, dismissals    |
| `--ease-in`     | `cubic-bezier(0.4, 0, 1, 1)`        | Acceleration         |
| `--ease-in-out` | `cubic-bezier(0.4, 0, 0.2, 1)`      | Standard transitions |
| `--ease-spring` | `cubic-bezier(0.34, 1.56, 0.64, 1)` | Playful bounces      |

### Animation Patterns

1. **Shuttle Reveal** — Elements slide in from direction with fade
   - Transform: `translateY(20px)` → `translateY(0)`
   - Opacity: 0 → 1
   - Duration: 400ms
   - Easing: ease-out

2. **Court Line Draw** — Borders/lines animate width/height
   - Width/Height: 0% → 100%
   - Duration: 600ms
   - Easing: ease-in-out

3. **Net Pulse** — Subtle glow pulse on active elements
   - Box-shadow intensity oscillation
   - Duration: 2s
   - Iteration: infinite

4. **Score Flip** — Number changes with 3D flip
   - Transform: `rotateX(90deg)` → `rotateX(0)`
   - Duration: 300ms

### Page Load Orchestration

Staggered entrance sequence:

1. Background fade (0ms)
2. Navigation slide down (100ms delay)
3. Sidebar fade in (200ms delay)
4. Content cards stagger (300ms base, 50ms per item)

---

## Components

### Buttons

**Primary Button**

- Background: `var(--color-accent)` (blue-600)
- Text: `var(--color-bg-primary)` (dark, for contrast)
- Border-radius: `--radius-md`
- Padding: 0.625rem 1.25rem
- Font: 600 weight, 0.875rem, uppercase, 0.05em letter-spacing
- Hover: Background shifts to `--color-accent-hover`, subtle lift shadow
- Active: Inset shadow, scale(0.98)
- Loading: Pulse animation, reduced opacity

**Secondary Button**

- Background: transparent
- Border: 1px solid `var(--color-border)`
- Text: `var(--color-text-primary)`
- Hover: Border color shifts to accent, subtle background tint

**Ghost Button**

- Background: transparent
- Text: `var(--color-text-secondary)`
- Hover: Text becomes primary, subtle background

**Touch target**

- Token: `--touch-target` (2.75rem, 44px), also available as `min-h-touch` / `min-w-touch` / `size-touch`.
- Below `lg` (phones and tablets), `.btn` (and so `Button`) has a minimum height and width of `--touch-target`. Desktop sizes are unchanged.
- Below `lg`, `.input` (inputs, selects, text areas, date picker) is at least `--touch-target` tall with `--text-mobile-body` text. `Tabs`, `SegmentedControl` and pagination buttons apply `max-lg:min-h-touch`.
- Input-like controls that do not use `.input` (`TimePicker`, `MultipleSelect`) use `max-lg:min-h-touch`; dropdown and time-picker option rows do too. Compact clickable icons (clear, password toggle, expand chevrons) and compact toggles (`Checkbox`, `Radio`, `Switch`) use `max-lg:touch-hit-area`, a transparent `--touch-target` hit area that does not enlarge the visible control.
- `.btn` sets a fixed minimum width below `lg`. The clipping risk is in narrow phone rows: a `flex-1` button can clip its label there, so in side-by-side footers use `max-md:flex-wrap` on the row and `max-md:flex-auto` on the buttons. The remedy intentionally stays `max-md` because tablet-width rows have room for the 44px minimum.
- Use the token for any other tappable control on event-day screens instead of one-off sizes.

### Cards

**Standard Card**

- Background: `var(--color-bg-secondary)`
- Border: 1px solid `var(--color-border)`
- Border-radius: `--radius-lg`
- Shadow: `--shadow-md`
- Padding: 1.5rem
- Hover: Border lightens, shadow deepens, translateY(-2px)

**Featured Card**

- Accent gradient overlay on top edge
- Border-top: 2px solid `var(--color-accent-dim)`

### Inputs

**Text Input**

- Background: `var(--color-bg-tertiary)`
- Border: 1px solid `var(--color-border)`
- Border-radius: `--radius-md`
- Padding: 0.625rem 0.875rem
- Focus: Border becomes accent, glow shadow
- Placeholder: `var(--color-text-tertiary)`

### Navigation

**Sidebar**

- Background: `var(--color-bg-secondary)`
- Width: 260px (desktop), full-slide (mobile)
- Active item: Accent left border (3px), subtle background tint
- Hover: Background lightens slightly

**Top Navigation**

- Background: `var(--color-bg-secondary)` with backdrop blur
- Height: 64px
- Border-bottom: 1px solid `var(--color-border)`

### Tables

- Header: Background `var(--color-bg-tertiary)`, uppercase text, 0.75rem
- Row: Border-bottom `var(--color-border-subtle)`
- Row hover: Background `var(--color-bg-tertiary)`
- Selected row: Left accent border, tinted background

### Badges & Tags

**Status Badge**

- Padding: 0.25rem 0.75rem
- Border-radius: `--radius-sm`
- Font: 500 weight, 0.75rem, uppercase
- Success: Green background tint, green text
- Warning: Amber background tint, amber text
- Error: Red background tint, red text

---

## Layout Patterns

### Dashboard Layout

```
┌──────────┬──────────────────────────┐
│          │  Header (64px)           │
│ Sidebar  ├──────────────────────────┤
│ (260px)  │                          │
│          │     Main Content         │
│          │     (fluid)              │
│          │                          │
│          │                          │
└──────────┴──────────────────────────┘
```

### Responsive Breakpoints

| Breakpoint | Width          | Layout Changes                        |
| ---------- | -------------- | ------------------------------------- |
| Mobile     | < 640px        | Single column, sidebar becomes drawer |
| Tablet     | 640px - 1024px | Sidebar collapses to icons            |
| Desktop    | > 1024px       | Full layout                           |

### Grid System

- 12-column grid on desktop
- 6-column on tablet
- 4-column on mobile
- Gap: 1.5rem (24px)

---

## Iconography

- **Library**: Lucide React
- **Size Scale**: 16px (sm), 20px (md), 24px (lg), 32px (xl)
- **Stroke Width**: 1.5px default, 2px for emphasis
- **Color**: Inherit from text color

---

## Accessibility

### Color Contrast

- All text meets WCAG AA standards (4.5:1 for body, 3:1 for large text)
- Accent color (blue-600) on light backgrounds meets WCAG AA contrast requirements

### Focus States

- All interactive elements have visible focus indicators
- Focus ring: 2px solid accent color with 2px offset
- Skip navigation links for keyboard users

### Motion Preferences

- Respect `prefers-reduced-motion` media query
- Provide instant transitions when motion is reduced

---

## Implementation Notes

### CSS Variable Setup

All design tokens are available as CSS custom properties in `src/styles/design-tokens.css`.

### Tailwind Configuration

Colors map to Tailwind's theme extension using CSS variables:

```javascript
colors: {
  background: {
    primary: 'var(--color-bg-primary)',
    secondary: 'var(--color-bg-secondary)',
    tertiary: 'var(--color-bg-tertiary)',
  },
  accent: {
    DEFAULT: 'var(--color-accent)',
    hover: 'var(--color-accent-hover)',
    dim: 'var(--color-accent-dim)',
  },
  // ... etc
}
```

### Font Loading

Fonts are loaded via Google Fonts with `display: swap`:

- Plus Jakarta Sans: 400, 500, 600, 700
- JetBrains Mono: 400, 500

---

## Badminton-Specific Patterns

### Score Display

- Large monospace numerals
- Current set highlighted with accent
- Previous sets in muted text

### Match Status

- Visual "net" divider between opponents
- Live indicator: pulsing red dot with "LIVE" label
- Winner checkmark in accent color

### Tournament Brackets

- Connected lines (SVG) between matches
- Winner progression highlighted
- Match cards with player avatars and scores

### Player Cards

- Avatar with availability indicator
- Stats displayed as mini bar charts
- Ranking badge: circular with rank number
