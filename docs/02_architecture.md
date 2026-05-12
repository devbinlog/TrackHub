# TrackHub — Architecture

## System Overview

TrackHub is a Next.js 15 application using Supabase as its backend-as-a-service platform. The system is deployed on Vercel with Supabase handling auth, database, storage, and realtime.

## Frontend Architecture

### Rendering Strategy

- **Server Components**: Layout shells, initial data fetching, SEO-critical pages
- **Client Components**: Interactive UI (audio player, upload forms, comments, realtime subscriptions)
- **Server Actions**: Form submissions, mutation flows
- **Route Handlers**: API endpoints for Supabase webhooks and Edge Function proxies

### State Management

- **Zustand**: Global UI state (sidebar, player, active workspace)
- **TanStack Query**: Server state, caching, background refetching
- **React Context**: Auth session propagation, theme

### Key Libraries

- `@supabase/ssr`: Server-side Supabase client with cookie-based sessions
- `wavesurfer.js`: Waveform rendering and audio playback
- `shadcn/ui`: Accessible component primitives
- `lucide-react`: Icon system
- `tailwind-merge` + `clsx`: Dynamic class composition

## Backend Architecture

### Supabase Services

**Auth**
- Email/password authentication
- Magic link authentication
- OAuth (GitHub, Google) — future
- JWT-based session management
- Server-side session via `@supabase/ssr`

**PostgreSQL Database**
- Normalized relational schema
- Row Level Security on every table
- Triggers for activity logs and updated_at
- UUID primary keys
- Soft deletes via `deleted_at`

**Storage**
- Private buckets only
- Signed URLs for all file access (15-minute expiry)
- Structured path: `/workspaces/{wid}/projects/{pid}/tracks/{tid}/versions/{vid}/{filename}`
- No public access to audio files

**Realtime**
- Channel-based subscriptions per workspace/project
- Presence for active collaborators
- Broadcast for comments and activity events

**Edge Functions**
- Signed URL generation with permission validation
- Webhook processing
- Audio metadata extraction

## Data Flow

### Upload Flow
```
Client selects file
  → Client-side file validation (type, size)
  → Create track_version record (pending)
  → Upload to Supabase Storage (private bucket)
  → Update track_version with file_asset_id (completed)
  → Write activity_log entry
  → Realtime broadcast to collaborators
```

### Playback Flow
```
User requests playback
  → Validate membership + permission in server action
  → Generate signed URL (15 min expiry)
  → Return to client
  → wavesurfer.js loads from signed URL
```

### Permission Flow
```
Every request
  → Supabase Auth JWT verified
  → RLS policies evaluated per-table per-row
  → Application-level role check (owner/editor/viewer)
```

## Security Architecture

- All storage is private — no public bucket access
- Signed URLs expire in 15 minutes
- RLS enforced at database level for every table
- Server Components never expose raw Supabase keys to client
- ANON key used only for auth flow
- SERVICE ROLE key never sent to browser
- Invitations use cryptographic tokens (not guessable IDs)
- Soft deletes only — no permanent data destruction via UI

## Deployment Architecture

```
GitHub (source truth)
  → Vercel (build + deploy)
  → Next.js App (Edge + Node.js runtimes)
  → Supabase (auth + database + storage + realtime)
```

Environment Variables:
- `NEXT_PUBLIC_SUPABASE_URL` — public
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — public
- `SUPABASE_SERVICE_ROLE_KEY` — server only
- `NEXT_PUBLIC_APP_URL` — canonical URL

## Scalability Considerations

- TanStack Query caching reduces redundant Supabase calls
- Realtime subscriptions are workspace-scoped (no global broadcasts)
- Storage uses CDN-friendly signed URLs
- Pagination on all list endpoints
- Future: resumable uploads via TUS protocol (Supabase Storage supports this)
- Future: local sync client communicates with same REST + Storage APIs
