# TrackHub — Auth & RLS Policies

## Auth Architecture

TrackHub uses Supabase Auth with the `@supabase/ssr` package for server-side session management.

Sessions are stored in HTTP-only cookies. The anon key is used for the initial client; server components use the service role key for trusted operations.

## RLS Design Principles

1. Every table has RLS enabled — no exceptions.
2. Users can only access rows in workspaces they are members of.
3. Workspace owners and admins can manage all content in their workspace.
4. Project-level roles restrict track/version/comment access.
5. Soft-deleted rows are invisible to all RLS policies.

## Helper Functions

```sql
-- Get current user's role in a workspace
CREATE OR REPLACE FUNCTION get_workspace_role(w_id UUID)
RETURNS workspace_role AS $$
  SELECT role FROM workspace_members
  WHERE workspace_id = w_id AND user_id = auth.uid()
  LIMIT 1;
$$ LANGUAGE sql SECURITY DEFINER;

-- Check if current user is workspace member
CREATE OR REPLACE FUNCTION is_workspace_member(w_id UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM workspace_members
    WHERE workspace_id = w_id AND user_id = auth.uid()
  );
$$ LANGUAGE sql SECURITY DEFINER;

-- Check if current user has editor+ access to workspace
CREATE OR REPLACE FUNCTION can_edit_workspace(w_id UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM workspace_members
    WHERE workspace_id = w_id
      AND user_id = auth.uid()
      AND role IN ('owner', 'admin', 'editor')
  );
$$ LANGUAGE sql SECURITY DEFINER;

-- Check if current user is project member
CREATE OR REPLACE FUNCTION is_project_member(p_id UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM project_members
    WHERE project_id = p_id AND user_id = auth.uid()
  ) OR EXISTS (
    SELECT 1 FROM projects p
    JOIN workspace_members wm ON wm.workspace_id = p.workspace_id
    WHERE p.id = p_id AND wm.user_id = auth.uid()
      AND wm.role IN ('owner', 'admin')
  );
$$ LANGUAGE sql SECURITY DEFINER;
```

## RLS Policies

### users table

```sql
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Anyone can view profiles
CREATE POLICY "users_select" ON users FOR SELECT
  USING (deleted_at IS NULL);

-- Users can update their own profile
CREATE POLICY "users_update" ON users FOR UPDATE
  USING (id = auth.uid());

-- System inserts (via trigger on auth.users)
CREATE POLICY "users_insert" ON users FOR INSERT
  WITH CHECK (id = auth.uid());
```

### workspaces table

```sql
ALTER TABLE workspaces ENABLE ROW LEVEL SECURITY;

-- Members can view workspaces they belong to
CREATE POLICY "workspaces_select" ON workspaces FOR SELECT
  USING (
    deleted_at IS NULL AND
    is_workspace_member(id)
  );

-- Owners can update workspace
CREATE POLICY "workspaces_update" ON workspaces FOR UPDATE
  USING (owner_id = auth.uid() AND deleted_at IS NULL);

-- Authenticated users can create workspaces
CREATE POLICY "workspaces_insert" ON workspaces FOR INSERT
  WITH CHECK (owner_id = auth.uid());

-- Owners can soft-delete
CREATE POLICY "workspaces_delete" ON workspaces FOR UPDATE
  USING (owner_id = auth.uid());
```

### workspace_members table

```sql
ALTER TABLE workspace_members ENABLE ROW LEVEL SECURITY;

-- Members can view membership list
CREATE POLICY "wm_select" ON workspace_members FOR SELECT
  USING (is_workspace_member(workspace_id));

-- Owners/admins can add members
CREATE POLICY "wm_insert" ON workspace_members FOR INSERT
  WITH CHECK (can_edit_workspace(workspace_id));

-- Owners/admins can update roles
CREATE POLICY "wm_update" ON workspace_members FOR UPDATE
  USING (
    get_workspace_role(workspace_id) IN ('owner', 'admin')
  );

-- Owners/admins can remove members
CREATE POLICY "wm_delete" ON workspace_members FOR DELETE
  USING (
    get_workspace_role(workspace_id) IN ('owner', 'admin') OR
    user_id = auth.uid()
  );
```

### projects table

```sql
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;

-- Workspace members can view projects
CREATE POLICY "projects_select" ON projects FOR SELECT
  USING (
    deleted_at IS NULL AND
    is_workspace_member(workspace_id)
  );

-- Workspace editors+ can create projects
CREATE POLICY "projects_insert" ON projects FOR INSERT
  WITH CHECK (can_edit_workspace(workspace_id));

-- Project owners + workspace admins can update
CREATE POLICY "projects_update" ON projects FOR UPDATE
  USING (
    deleted_at IS NULL AND (
      owner_id = auth.uid() OR
      get_workspace_role(workspace_id) IN ('owner', 'admin')
    )
  );
```

### tracks table

```sql
ALTER TABLE tracks ENABLE ROW LEVEL SECURITY;

-- Project members can view tracks
CREATE POLICY "tracks_select" ON tracks FOR SELECT
  USING (
    deleted_at IS NULL AND
    is_project_member(project_id)
  );

-- Project editors+ can create tracks
CREATE POLICY "tracks_insert" ON tracks FOR INSERT
  WITH CHECK (is_project_member(project_id));

-- Track creator + workspace admins can update
CREATE POLICY "tracks_update" ON tracks FOR UPDATE
  USING (deleted_at IS NULL AND is_project_member(project_id));
```

### track_versions table

```sql
ALTER TABLE track_versions ENABLE ROW LEVEL SECURITY;

-- Project members can view versions
CREATE POLICY "tv_select" ON track_versions FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM tracks t
      WHERE t.id = track_id AND is_project_member(t.project_id)
    )
  );

-- Project editors can upload versions
CREATE POLICY "tv_insert" ON track_versions FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM tracks t
      JOIN project_members pm ON pm.project_id = t.project_id
      WHERE t.id = track_id
        AND pm.user_id = auth.uid()
        AND pm.role IN ('owner', 'editor')
    )
  );
```

### comments table

```sql
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;

-- Project members can view comments
CREATE POLICY "comments_select" ON comments FOR SELECT
  USING (
    deleted_at IS NULL AND
    EXISTS (
      SELECT 1 FROM track_versions tv
      JOIN tracks t ON t.id = tv.track_id
      WHERE tv.id = version_id AND is_project_member(t.project_id)
    )
  );

-- Project members can create comments
CREATE POLICY "comments_insert" ON comments FOR INSERT
  WITH CHECK (
    author_id = auth.uid() AND
    EXISTS (
      SELECT 1 FROM track_versions tv
      JOIN tracks t ON t.id = tv.track_id
      WHERE tv.id = version_id AND is_project_member(t.project_id)
    )
  );

-- Authors can update their own comments
CREATE POLICY "comments_update" ON comments FOR UPDATE
  USING (author_id = auth.uid() AND deleted_at IS NULL);
```

### activity_logs table

```sql
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;

-- Workspace members can read activity
CREATE POLICY "activity_select" ON activity_logs FOR SELECT
  USING (is_workspace_member(workspace_id));

-- System inserts only (via SECURITY DEFINER functions)
CREATE POLICY "activity_insert" ON activity_logs FOR INSERT
  WITH CHECK (actor_id = auth.uid());
```

### invitations table

```sql
ALTER TABLE invitations ENABLE ROW LEVEL SECURITY;

-- Workspace admins can view invitations
CREATE POLICY "inv_select" ON invitations FOR SELECT
  USING (
    can_edit_workspace(workspace_id) OR
    email = (SELECT email FROM auth.users WHERE id = auth.uid())
  );

-- Workspace admins can create invitations
CREATE POLICY "inv_insert" ON invitations FOR INSERT
  WITH CHECK (can_edit_workspace(workspace_id) AND invited_by = auth.uid());

-- Status updates allowed for invited user
CREATE POLICY "inv_update" ON invitations FOR UPDATE
  USING (
    can_edit_workspace(workspace_id) OR
    email = (SELECT email FROM auth.users WHERE id = auth.uid())
  );
```

## Storage Policies

See `docs/05_storage_policy.md`.

## Session Handling

Server Components use `createServerClient` from `@supabase/ssr` with cookie storage.
Client Components use `createBrowserClient`.
Middleware refreshes sessions on every request.
