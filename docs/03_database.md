# TrackHub — Database Schema

## Design Principles

- UUID primary keys (gen_random_uuid())
- Every table has: id, created_at, updated_at, deleted_at
- Soft deletes only (deleted_at IS NULL filter)
- All foreign keys explicitly defined
- RLS enabled on every table
- Indexes on all foreign keys and common query fields

## Entity Relationship Summary

```
users (via Supabase Auth)
  └── workspaces (owner_id)
        └── workspace_members (workspace_id, user_id, role)
        └── projects (workspace_id)
              └── project_members (project_id, user_id, role)
              └── tracks (project_id)
                    └── track_versions (track_id, uploaded_by)
                          └── file_assets (version_id)
              └── comments (project_id, track_id, version_id)
  └── invitations (workspace_id, invited_by)
  └── activity_logs (workspace_id, project_id, actor_id)
```

## Tables

### users (profile extension of auth.users)

```sql
CREATE TABLE public.users (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username    TEXT UNIQUE NOT NULL,
  display_name TEXT,
  avatar_url  TEXT,
  bio         TEXT,
  website     TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at  TIMESTAMPTZ
);
```

### workspaces

```sql
CREATE TABLE public.workspaces (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id    UUID NOT NULL REFERENCES public.users(id),
  slug        TEXT UNIQUE NOT NULL,
  name        TEXT NOT NULL,
  description TEXT,
  avatar_url  TEXT,
  plan        TEXT NOT NULL DEFAULT 'free',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at  TIMESTAMPTZ
);
```

### workspace_members

```sql
CREATE TYPE workspace_role AS ENUM ('owner', 'admin', 'editor', 'viewer');

CREATE TABLE public.workspace_members (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  user_id      UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  role         workspace_role NOT NULL DEFAULT 'viewer',
  joined_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(workspace_id, user_id)
);
```

### projects

```sql
CREATE TYPE project_status AS ENUM ('active', 'archived', 'completed');

CREATE TABLE public.projects (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  owner_id     UUID NOT NULL REFERENCES public.users(id),
  name         TEXT NOT NULL,
  description  TEXT,
  status       project_status NOT NULL DEFAULT 'active',
  cover_url    TEXT,
  bpm          INTEGER,
  key          TEXT,
  genre        TEXT,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at   TIMESTAMPTZ
);
```

### project_members

```sql
CREATE TYPE project_role AS ENUM ('owner', 'editor', 'reviewer', 'viewer');

CREATE TABLE public.project_members (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  user_id    UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  role       project_role NOT NULL DEFAULT 'viewer',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(project_id, user_id)
);
```

### tracks

```sql
CREATE TYPE track_type AS ENUM ('master', 'stem', 'demo', 'reference', 'bounce');

CREATE TABLE public.tracks (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id      UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  created_by      UUID NOT NULL REFERENCES public.users(id),
  name            TEXT NOT NULL,
  description     TEXT,
  type            track_type NOT NULL DEFAULT 'master',
  color           TEXT,
  position        INTEGER NOT NULL DEFAULT 0,
  latest_version_id UUID,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at      TIMESTAMPTZ
);
```

### track_versions

```sql
CREATE TYPE version_status AS ENUM ('pending', 'processing', 'ready', 'failed');

CREATE TABLE public.track_versions (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  track_id     UUID NOT NULL REFERENCES public.tracks(id) ON DELETE CASCADE,
  uploaded_by  UUID NOT NULL REFERENCES public.users(id),
  version_number INTEGER NOT NULL,
  label        TEXT,
  notes        TEXT,
  status       version_status NOT NULL DEFAULT 'pending',
  duration_ms  INTEGER,
  waveform_data JSONB,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(track_id, version_number)
);
```

### file_assets

```sql
CREATE TABLE public.file_assets (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  version_id   UUID NOT NULL REFERENCES public.track_versions(id) ON DELETE CASCADE,
  storage_path TEXT NOT NULL,
  file_name    TEXT NOT NULL,
  file_size    BIGINT NOT NULL,
  mime_type    TEXT NOT NULL,
  checksum     TEXT,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

### comments

```sql
CREATE TABLE public.comments (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  version_id   UUID NOT NULL REFERENCES public.track_versions(id) ON DELETE CASCADE,
  author_id    UUID NOT NULL REFERENCES public.users(id),
  content      TEXT NOT NULL,
  timestamp_ms INTEGER,
  is_resolved  BOOLEAN NOT NULL DEFAULT false,
  parent_id    UUID REFERENCES public.comments(id),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at   TIMESTAMPTZ
);
```

### invitations

```sql
CREATE TYPE invitation_status AS ENUM ('pending', 'accepted', 'declined', 'expired');

CREATE TABLE public.invitations (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  invited_by   UUID NOT NULL REFERENCES public.users(id),
  email        TEXT NOT NULL,
  role         workspace_role NOT NULL DEFAULT 'viewer',
  token        TEXT UNIQUE NOT NULL DEFAULT encode(gen_random_bytes(32), 'hex'),
  status       invitation_status NOT NULL DEFAULT 'pending',
  expires_at   TIMESTAMPTZ NOT NULL DEFAULT (now() + INTERVAL '7 days'),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

### activity_logs

```sql
CREATE TABLE public.activity_logs (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  project_id   UUID REFERENCES public.projects(id),
  track_id     UUID REFERENCES public.tracks(id),
  actor_id     UUID NOT NULL REFERENCES public.users(id),
  action       TEXT NOT NULL,
  metadata     JSONB,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

## Indexes

```sql
CREATE INDEX idx_workspace_members_workspace ON workspace_members(workspace_id);
CREATE INDEX idx_workspace_members_user ON workspace_members(user_id);
CREATE INDEX idx_projects_workspace ON projects(workspace_id);
CREATE INDEX idx_projects_deleted_at ON projects(deleted_at);
CREATE INDEX idx_project_members_project ON project_members(project_id);
CREATE INDEX idx_project_members_user ON project_members(user_id);
CREATE INDEX idx_tracks_project ON tracks(project_id);
CREATE INDEX idx_tracks_deleted_at ON tracks(deleted_at);
CREATE INDEX idx_track_versions_track ON track_versions(track_id);
CREATE INDEX idx_comments_version ON comments(version_id);
CREATE INDEX idx_comments_author ON comments(author_id);
CREATE INDEX idx_activity_logs_workspace ON activity_logs(workspace_id);
CREATE INDEX idx_activity_logs_project ON activity_logs(project_id);
CREATE INDEX idx_activity_logs_actor ON activity_logs(actor_id);
CREATE INDEX idx_invitations_token ON invitations(token);
CREATE INDEX idx_invitations_email ON invitations(email);
```

## Triggers

```sql
-- auto-update updated_at on all tables
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
```

## RLS Summary

See `docs/04_auth_policy.md` for full RLS policies.

Key principle: every table has RLS enabled. Users can only see data in workspaces they are members of.
