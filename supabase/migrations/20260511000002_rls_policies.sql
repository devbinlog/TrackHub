-- TrackHub RLS Policies Migration

-- Helper functions
CREATE OR REPLACE FUNCTION get_workspace_role(w_id UUID)
RETURNS workspace_role AS $$
  SELECT role FROM workspace_members
  WHERE workspace_id = w_id AND user_id = auth.uid()
  LIMIT 1;
$$ LANGUAGE sql SECURITY DEFINER STABLE;

CREATE OR REPLACE FUNCTION is_workspace_member(w_id UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM workspace_members
    WHERE workspace_id = w_id AND user_id = auth.uid()
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

CREATE OR REPLACE FUNCTION can_edit_workspace(w_id UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM workspace_members
    WHERE workspace_id = w_id
      AND user_id = auth.uid()
      AND role IN ('owner', 'admin', 'editor')
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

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
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Enable RLS on all tables
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workspaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workspace_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tracks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.track_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.file_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;

-- =====================
-- USERS
-- =====================
CREATE POLICY "users_select" ON public.users
  FOR SELECT USING (deleted_at IS NULL);

CREATE POLICY "users_insert" ON public.users
  FOR INSERT WITH CHECK (id = auth.uid());

CREATE POLICY "users_update" ON public.users
  FOR UPDATE USING (id = auth.uid());

-- =====================
-- WORKSPACES
-- =====================
CREATE POLICY "workspaces_select" ON public.workspaces
  FOR SELECT USING (deleted_at IS NULL AND is_workspace_member(id));

CREATE POLICY "workspaces_insert" ON public.workspaces
  FOR INSERT WITH CHECK (owner_id = auth.uid());

CREATE POLICY "workspaces_update" ON public.workspaces
  FOR UPDATE USING (owner_id = auth.uid() AND deleted_at IS NULL);

-- =====================
-- WORKSPACE MEMBERS
-- =====================
CREATE POLICY "wm_select" ON public.workspace_members
  FOR SELECT USING (is_workspace_member(workspace_id));

CREATE POLICY "wm_insert" ON public.workspace_members
  FOR INSERT WITH CHECK (can_edit_workspace(workspace_id));

CREATE POLICY "wm_update" ON public.workspace_members
  FOR UPDATE USING (get_workspace_role(workspace_id) IN ('owner', 'admin'));

CREATE POLICY "wm_delete" ON public.workspace_members
  FOR DELETE USING (
    get_workspace_role(workspace_id) IN ('owner', 'admin') OR
    user_id = auth.uid()
  );

-- =====================
-- PROJECTS
-- =====================
CREATE POLICY "projects_select" ON public.projects
  FOR SELECT USING (deleted_at IS NULL AND is_workspace_member(workspace_id));

CREATE POLICY "projects_insert" ON public.projects
  FOR INSERT WITH CHECK (can_edit_workspace(workspace_id) AND owner_id = auth.uid());

CREATE POLICY "projects_update" ON public.projects
  FOR UPDATE USING (
    deleted_at IS NULL AND (
      owner_id = auth.uid() OR
      get_workspace_role(workspace_id) IN ('owner', 'admin')
    )
  );

-- =====================
-- PROJECT MEMBERS
-- =====================
CREATE POLICY "pm_select" ON public.project_members
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM projects p
      WHERE p.id = project_id AND is_workspace_member(p.workspace_id)
    )
  );

CREATE POLICY "pm_insert" ON public.project_members
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM projects p
      WHERE p.id = project_id AND can_edit_workspace(p.workspace_id)
    )
  );

-- =====================
-- TRACKS
-- =====================
CREATE POLICY "tracks_select" ON public.tracks
  FOR SELECT USING (
    deleted_at IS NULL AND is_project_member(project_id)
  );

CREATE POLICY "tracks_insert" ON public.tracks
  FOR INSERT WITH CHECK (
    is_project_member(project_id) AND created_by = auth.uid()
  );

CREATE POLICY "tracks_update" ON public.tracks
  FOR UPDATE USING (
    deleted_at IS NULL AND is_project_member(project_id)
  );

-- =====================
-- TRACK VERSIONS
-- =====================
CREATE POLICY "tv_select" ON public.track_versions
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM tracks t
      WHERE t.id = track_id AND is_project_member(t.project_id)
    )
  );

CREATE POLICY "tv_insert" ON public.track_versions
  FOR INSERT WITH CHECK (
    uploaded_by = auth.uid() AND
    EXISTS (
      SELECT 1 FROM tracks t
      JOIN project_members pm ON pm.project_id = t.project_id
      WHERE t.id = track_id
        AND pm.user_id = auth.uid()
        AND pm.role IN ('owner', 'editor')
    )
  );

CREATE POLICY "tv_update" ON public.track_versions
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM tracks t
      WHERE t.id = track_id AND is_project_member(t.project_id)
    )
  );

-- =====================
-- FILE ASSETS
-- =====================
CREATE POLICY "fa_select" ON public.file_assets
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM track_versions tv
      JOIN tracks t ON t.id = tv.track_id
      WHERE tv.id = version_id AND is_project_member(t.project_id)
    )
  );

CREATE POLICY "fa_insert" ON public.file_assets
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM track_versions tv
      JOIN tracks t ON t.id = tv.track_id
      JOIN project_members pm ON pm.project_id = t.project_id
      WHERE tv.id = version_id
        AND pm.user_id = auth.uid()
        AND pm.role IN ('owner', 'editor')
    )
  );

-- =====================
-- COMMENTS
-- =====================
CREATE POLICY "comments_select" ON public.comments
  FOR SELECT USING (
    deleted_at IS NULL AND
    EXISTS (
      SELECT 1 FROM track_versions tv
      JOIN tracks t ON t.id = tv.track_id
      WHERE tv.id = version_id AND is_project_member(t.project_id)
    )
  );

CREATE POLICY "comments_insert" ON public.comments
  FOR INSERT WITH CHECK (
    author_id = auth.uid() AND
    EXISTS (
      SELECT 1 FROM track_versions tv
      JOIN tracks t ON t.id = tv.track_id
      WHERE tv.id = version_id AND is_project_member(t.project_id)
    )
  );

CREATE POLICY "comments_update" ON public.comments
  FOR UPDATE USING (author_id = auth.uid() AND deleted_at IS NULL);

-- =====================
-- INVITATIONS
-- =====================
CREATE POLICY "inv_select" ON public.invitations
  FOR SELECT USING (
    can_edit_workspace(workspace_id) OR
    email = (SELECT email FROM auth.users WHERE id = auth.uid())
  );

CREATE POLICY "inv_insert" ON public.invitations
  FOR INSERT WITH CHECK (
    can_edit_workspace(workspace_id) AND invited_by = auth.uid()
  );

CREATE POLICY "inv_update" ON public.invitations
  FOR UPDATE USING (
    can_edit_workspace(workspace_id) OR
    email = (SELECT email FROM auth.users WHERE id = auth.uid())
  );

-- =====================
-- ACTIVITY LOGS
-- =====================
CREATE POLICY "activity_select" ON public.activity_logs
  FOR SELECT USING (is_workspace_member(workspace_id));

CREATE POLICY "activity_insert" ON public.activity_logs
  FOR INSERT WITH CHECK (actor_id = auth.uid());
