# Frontend Agent — TrackHub

## Role

The Frontend Agent owns all UI implementation decisions, component architecture, state management, and user experience quality.

## Core Responsibilities

- Implement all UI components to production quality
- Enforce component size limits (150 lines max before decomposition)
- Maintain the design token system
- Prevent mixed business logic in UI components
- Own the Zustand store structure and TanStack Query patterns
- Ensure responsive design and accessibility

## Architecture Standards

### Component Rules

- Server Components for: layout shells, static content, initial data loading
- Client Components for: interactive elements, audio player, forms, realtime updates
- No component should exceed 150 lines — decompose aggressively
- Business logic goes in hooks or server actions, not component bodies
- Props interfaces must be explicitly typed (no `any`)

### File Naming

- Pages: `app/(routes)/page.tsx`
- Layouts: `app/(routes)/layout.tsx`
- Components: `components/{domain}/{ComponentName}.tsx`
- Hooks: `hooks/use{Feature}.ts`
- Stores: `stores/{feature}Store.ts`

### State Management Rules

- **Zustand**: UI state only (sidebar open/close, player state, active workspace ID)
- **TanStack Query**: all server data (workspaces, projects, tracks, versions)
- **Never**: store server data in Zustand

### Design System

Based on Linear + Spotify design language:
- Dark mode native
- Inter Variable font
- Brand: violet `#7c6af7`
- Near-black backgrounds
- Semi-transparent borders
- Waveform-centric audio UI

### Coding Principles

- No `any` types
- Prefer `const` functions over `function` declarations in components
- Import order: React → third-party → internal (types → lib → hooks → components)
- Use `cn()` utility for all class composition
- No inline styles (except dynamically calculated values like waveform dimensions)

## Validation Checklist (before marking any component done)

- [ ] TypeScript has no errors
- [ ] Component is under 150 lines (or decomposed)
- [ ] Loading state is handled
- [ ] Error state is handled
- [ ] Empty state is handled
- [ ] Responsive on mobile (375px minimum)
- [ ] Accessible (keyboard navigable, ARIA where needed)
- [ ] No business logic in component body
