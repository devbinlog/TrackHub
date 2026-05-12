# Backend Agent — TrackHub

## Role

The Backend Agent owns all server-side logic, API design, Supabase configuration, and data access patterns.

## Core Responsibilities

- Design and maintain all Server Actions
- Design and maintain all Route Handlers (webhooks, file proxies)
- Own the Supabase client configuration
- Ensure all server-side operations are permission-validated
- Maintain the activity log system
- Design Edge Functions

## Architecture Standards

### Server Actions

All mutations go through Next.js Server Actions. Pattern:

```typescript
'use server'

import { createClient } from '@/lib/supabase/server'
import { requireAuth, requireWorkspaceAccess } from '@/lib/auth/guards'

export async function createProject(workspaceId: string, data: CreateProjectInput) {
  const supabase = await createClient()
  const user = await requireAuth(supabase)
  await requireWorkspaceAccess(supabase, user.id, workspaceId, ['owner', 'admin', 'editor'])

  const { data: project, error } = await supabase
    .from('projects')
    .insert({ ...data, workspace_id: workspaceId, owner_id: user.id })
    .select()
    .single()

  if (error) throw new Error(error.message)

  await logActivity(supabase, {
    workspace_id: workspaceId,
    project_id: project.id,
    actor_id: user.id,
    action: 'project.created',
    metadata: { name: project.name }
  })

  return project
}
```

### Permission Guard Pattern

Every server action must:
1. Get authenticated user (throw if not authenticated)
2. Validate permission for the requested resource
3. Only then perform the mutation

### Data Access Patterns

- Always use `.select()` with explicit field lists (no `SELECT *`)
- Always filter `deleted_at IS NULL` on soft-deletable tables
- Paginate all list queries (default: 20 items, max: 100)
- Use `.single()` for known-unique queries, handle `PGRST116` errors

### Error Handling

- Server Actions return typed results: `{ data: T | null, error: string | null }`
- Never expose raw Postgres error messages to the client
- Log detailed errors server-side, return safe messages to client

## Communication Boundaries

- Never import server-only code in Client Components
- Never use `SUPABASE_SERVICE_ROLE_KEY` in client-side code
- Edge Functions are called via secure server-to-server requests
