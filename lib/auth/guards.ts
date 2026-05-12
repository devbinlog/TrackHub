import { redirect } from 'next/navigation'
import type { SupabaseClient } from '@supabase/supabase-js'
import type { WorkspaceRole, ProjectRole } from '@/types/database'

/* eslint-disable @typescript-eslint/no-explicit-any */

export async function requireAuth(supabase: SupabaseClient) {
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    redirect('/login')
  }

  return user
}

export async function requireWorkspaceAccess(
  supabase: SupabaseClient,
  userId: string,
  workspaceId: string,
  requiredRoles: WorkspaceRole[] = ['owner', 'admin', 'editor', 'viewer']
) {
  const { data: membership } = await (supabase as any)
    .from('workspace_members')
    .select('role')
    .eq('workspace_id', workspaceId)
    .eq('user_id', userId)
    .single()

  const m = membership as { role: WorkspaceRole } | null

  if (!m || !requiredRoles.includes(m.role)) {
    redirect('/dashboard')
  }

  return m.role
}

export async function requireProjectAccess(
  supabase: SupabaseClient,
  userId: string,
  projectId: string,
  requiredRoles: ProjectRole[] = ['owner', 'editor', 'reviewer', 'viewer']
) {
  const { data: projectMember } = await (supabase as any)
    .from('project_members')
    .select('role')
    .eq('project_id', projectId)
    .eq('user_id', userId)
    .single()

  const pm = projectMember as { role: ProjectRole } | null
  if (pm && requiredRoles.includes(pm.role)) {
    return pm.role
  }

  const { data: project } = await (supabase as any)
    .from('projects')
    .select('workspace_id')
    .eq('id', projectId)
    .single()

  const p = project as { workspace_id: string } | null
  if (!p) redirect('/dashboard')

  const { data: workspaceMember } = await (supabase as any)
    .from('workspace_members')
    .select('role')
    .eq('workspace_id', p.workspace_id)
    .eq('user_id', userId)
    .single()

  const wm = workspaceMember as { role: WorkspaceRole } | null
  if (wm && ['owner', 'admin'].includes(wm.role) && requiredRoles.length > 0) {
    return 'owner' as ProjectRole
  }

  redirect('/dashboard')
}
