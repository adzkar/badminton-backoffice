# Design System Quick Start

## Overview

The Badminton Backoffice uses a court-inspired dark theme with lime green accents reminiscent of badminton court lines.

## Key Features

- **Dark theme** optimized for long admin sessions
- **Lime accent color** (`#a3e635`) - the signature "court line" color
- **DM Serif Display** for headlines (elegant contrast to the sporty theme)
- **Plus Jakarta Sans** for UI text (modern, geometric, highly readable)
- **CSS custom properties** for all design tokens
- **Responsive** layouts with mobile-first approach

## Quick Usage Guide

### Colors

```tsx
// Using CSS variables directly
<div className="bg-[var(--color-bg-secondary)] text-[var(--color-text-primary)]">

// Or use utility classes
<div className="bg-secondary text-primary">

// Accent color
<button className="bg-[var(--color-accent)] text-[var(--color-bg-primary)]">
```

### Typography

```tsx
// Headlines use DM Serif Display
<h1 className="font-display text-4xl">Page Title</h1>

// UI text uses Plus Jakarta Sans
<p className="font-body text-secondary">Body text</p>

// Monospace for data
<code className="font-mono">match_id_123</code>
```

### Components

```tsx
// Buttons
<button className="btn btn-primary">Primary</button>
<button className="btn btn-secondary">Secondary</button>
<button className="btn btn-ghost">Ghost</button>

// Cards
<div className="card">Standard card</div>
<div className="card card-featured">Card with accent top border</div>
<div className="card card-interactive hover-lift">Hover lift effect</div>

// Inputs
<input className="input" placeholder="Enter text..." />
<input className="input input-lg" placeholder="Large input" />

// Badges
<span className="badge badge-success">Active</span>
<span className="badge badge-warning">Pending</span>
<span className="badge badge-error">Failed</span>
<span className="badge badge-accent">Featured</span>
```

### Animations

```tsx
// Entrance animations
<div className="animate-shuttle-up">Slides in from bottom</div>
<div className="animate-shuttle-left">Slides in from right</div>

// Stagger children
<div className="stagger-children">
  <Card /> {/* 0ms delay */}
  <Card /> {/* 50ms delay */}
  <Card /> {/* 100ms delay */}
</div>

// With delay
<div className="animate-fade-in delay-200">Delayed fade in</div>

// Continuous animations
<div className="animate-net-pulse">Pulsing glow</div>
<div className="animate-live">Live indicator</div>
```

### Layout

```tsx
// Use the DashboardLayout component
import { DashboardLayout } from "@/components/layout/DashboardLayout";

function MyPage() {
  return (
    <DashboardLayout>
      <h1>Page Content</h1>
    </DashboardLayout>
  );
}
```

## Design Tokens Reference

### Colors

| Token                    | Value     | Usage                |
| ------------------------ | --------- | -------------------- |
| `--color-bg-primary`     | `#0a0f0d` | Main background      |
| `--color-bg-secondary`   | `#141b18` | Cards, sidebars      |
| `--color-bg-tertiary`    | `#1a2420` | Inputs, hover states |
| `--color-accent`         | `#a3e635` | Primary accent       |
| `--color-accent-hover`   | `#bef264` | Hover accent         |
| `--color-text-primary`   | `#fafaf9` | Primary text         |
| `--color-text-secondary` | `#a8a29e` | Secondary text       |
| `--color-border`         | `#292524` | Borders              |

### Spacing

Tokens follow Tailwind's convention: `--space-1` (0.25rem), `--space-2` (0.5rem), etc.

### Shadows

| Token             | Usage             |
| ----------------- | ----------------- |
| `--shadow-sm`     | Subtle elevation  |
| `--shadow-md`     | Cards             |
| `--shadow-lg`     | Modals, dropdowns |
| `--shadow-accent` | Focus states      |

## Responsive Breakpoints

- Mobile: `< 640px` - Single column, drawer navigation
- Tablet: `640px - 1024px` - Collapsible sidebar
- Desktop: `> 1024px` - Full sidebar layout

## Accessibility

- All interactive elements have visible focus states
- Color contrast meets WCAG AA standards
- Respects `prefers-reduced-motion` for animations
- Semantic HTML structure

## File Structure

```
src/
├── styles/
│   ├── design-tokens.css    # All CSS custom properties
│   ├── animations.css       # Keyframes & animation utilities
│   └── components.css       # Component class definitions
├── components/
│   ├── layout/
│   │   ├── DashboardLayout.tsx   # Main layout wrapper
│   │   ├── Sidebar.tsx          # Navigation sidebar
│   │   └── Header.tsx           # Top navigation
│   └── ...
└── index.css                # Global styles & imports
```

## Customization

To modify the theme, edit `src/styles/design-tokens.css`. The design system uses CSS custom properties, so changes will propagate throughout the entire application.

## Example: Creating a New Page

```tsx
// src/routes/_authenticated/tournaments.tsx
import { createFileRoute } from "@tanstack/react-router";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Icon } from "@iconify/react";

export const Route = createFileRoute("/_authenticated/tournaments")({
  component: TournamentsPage,
});

function TournamentsPage() {
  return (
    <DashboardLayout>
      {/* Page header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-3xl">Tournaments</h1>
          <p className="text-secondary mt-1">Manage your tournaments</p>
        </div>
        <button className="btn btn-primary">
          <Icon icon="lucide:plus" className="w-4 h-4" />
          New Tournament
        </button>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8 stagger-children">
        <div className="card card-featured">
          <p className="text-tertiary text-sm uppercase tracking-wider">
            Active
          </p>
          <p className="font-display text-3xl mt-2">12</p>
        </div>
        <div className="card">
          <p className="text-tertiary text-sm uppercase tracking-wider">
            Upcoming
          </p>
          <p className="font-display text-3xl mt-2">5</p>
        </div>
        <div className="card">
          <p className="text-tertiary text-sm uppercase tracking-wider">
            Completed
          </p>
          <p className="font-display text-3xl mt-2">48</p>
        </div>
      </div>

      {/* Table */}
      <div className="card">
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Tournament</th>
                <th>Date</th>
                <th>Status</th>
                <th>Players</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Jakarta Open 2024</td>
                <td>Jan 15-20, 2024</td>
                <td>
                  <span className="badge badge-success">Active</span>
                </td>
                <td>128</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}
```
