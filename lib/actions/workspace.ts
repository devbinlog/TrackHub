'use server'

import { createClient } from '@/lib/supabase/server'
import { requireAuth, requireWorkspaceAccess } from '@/lib/auth/guards'
import { revalidatePath } from 'next/cache'
import type { ActionResult, CreateWorkspaceInput, CreateProjectInput } from '@/types'

export async function createWorkspace(
  input: CreateWorkspaceInput
): Promise<ActionResult<{ slug: string }>> {
  const supabase = await createClient()
  const user = await requireAuth(supabase)

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: wsData, error } = await (supabase as any)
    .from('workspaces')
    .insert({
      owner_id: user.id,
      name: input.name,
      slug: input.slug,
      description: input.description ?? null,
    })
    .select('id, slug')
    .single()

  if (error) {
    if ((error as { code: string }).code === '23505') {
      return { data: null, error: 'That URL slug is already taken. Please choose another.' }
    }
    return { data: null, error: 'Failed to create workspace. Please try again.' }
  }

  const workspace = wsData as { id: string; slug: string }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await (supabase as any).from('workspace_members').insert({
    workspace_id: workspace.id,
    user_id: user.id,
    role: 'owner',
  })

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await (supabase as any).from('activity_logs').insert({
    workspace_id: workspace.id,
    actor_id: user.id,
    action: 'workspace.created',
    metadata: { name: input.name },
  })

  revalidatePath('/dashboard')
  return { data: { slug: workspace.slug }, error: null }
}

export async function createProject(
  workspaceId: string,
  input: CreateProjectInput
): Promise<ActionResult<{ id: string }>> {
  const supabase = await createClient()
  const user = await requireAuth(supabase)
  await requireWorkspaceAccess(supabase, user.id, workspaceId, ['owner', 'admin', 'editor'])

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: projectData, error } = await (supabase as any)
    .from('projects')
    .insert({
      workspace_id: workspaceId,
      owner_id: user.id,
      name: input.name,
      description: input.description ?? null,
      bpm: input.bpm ?? null,
      key: input.key ?? null,
      genre: input.genre ?? null,
    })
    .select('id')
    .single()

  if (error) {
    return { data: null, error: 'Failed to create project. Please try again.' }
  }

  const project = projectData as { id: string }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await (supabase as any).from('project_members').insert({
    project_id: project.id,
    user_id: user.id,
    role: 'owner',
  })

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await (supabase as any).from('activity_logs').insert({
    workspace_id: workspaceId,
    project_id: project.id,
    actor_id: user.id,
    action: 'project.created',
    metadata: { name: input.name },
  })

  revalidatePath(`/workspaces`)
  return { data: { id: project.id }, error: null }
}

export async function updateWorkspace(
  workspaceId: string,
  input: { name?: string; description?: string }
): Promise<ActionResult<void>> {
  const supabase = await createClient()
  const user = await requireAuth(supabase)
  await requireWorkspaceAccess(supabase, user.id, workspaceId, ['owner'])

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any)
    .from('workspaces')
    .update({ ...input, updated_at: new Date().toISOString() })
    .eq('id', workspaceId)

  if (error) return { data: null, error: 'Failed to update workspace.' }

  revalidatePath(`/dashboard`)
  return { data: undefined, error: null }
}

export async function updateMemberRole(
  workspaceId: string,
  memberId: string,
  role: 'admin' | 'editor' | 'viewer'
): Promise<ActionResult<void>> {
  const supabase = await createClient()
  const user = await requireAuth(supabase)
  await requireWorkspaceAccess(supabase, user.id, workspaceId, ['owner', 'admin'])

  // Prevent changing the owner's role
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: target } = await (supabase as any)
    .from('workspace_members')
    .select('role')
    .eq('workspace_id', workspaceId)
    .eq('user_id', memberId)
    .single()

  if (!target) return { data: null, error: 'Member not found.' }
  if ((target as { role: string }).role === 'owner') {
    return { data: null, error: 'Cannot change the workspace owner role.' }
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any)
    .from('workspace_members')
    .update({ role })
    .eq('workspace_id', workspaceId)
    .eq('user_id', memberId)

  if (error) return { data: null, error: 'Failed to update role.' }

  revalidatePath(`/workspaces`)
  return { data: undefined, error: null }
}

export async function removeMember(
  workspaceId: string,
  memberId: string
): Promise<ActionResult<void>> {
  const supabase = await createClient()
  const user = await requireAuth(supabase)
  await requireWorkspaceAccess(supabase, user.id, workspaceId, ['owner', 'admin'])

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: target } = await (supabase as any)
    .from('workspace_members')
    .select('role')
    .eq('workspace_id', workspaceId)
    .eq('user_id', memberId)
    .single()

  if (!target) return { data: null, error: 'Member not found.' }
  if ((target as { role: string }).role === 'owner') {
    return { data: null, error: 'Cannot remove the workspace owner.' }
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any)
    .from('workspace_members')
    .delete()
    .eq('workspace_id', workspaceId)
    .eq('user_id', memberId)

  if (error) return { data: null, error: 'Failed to remove member.' }

  revalidatePath(`/workspaces`)
  return { data: undefined, error: null }
}

export async function inviteMember(
  workspaceId: string,
  email: string,
  role: 'editor' | 'viewer'
): Promise<ActionResult<void>> {
  const supabase = await createClient()
  const user = await requireAuth(supabase)
  await requireWorkspaceAccess(supabase, user.id, workspaceId, ['owner', 'admin'])

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: existing } = await (supabase as any)
    .from('invitations')
    .select('id')
    .eq('workspace_id', workspaceId)
    .eq('email', email)
    .eq('status', 'pending')
    .maybeSingle()

  if (existing) {
    return { data: null, error: 'An invitation has already been sent to this email.' }
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any).from('invitations').insert({
    workspace_id: workspaceId,
    invited_by: user.id,
    email,
    role,
  })

  if (error) {
    return { data: null, error: 'Failed to create invitation.' }
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await (supabase as any).from('activity_logs').insert({
    workspace_id: workspaceId,
    actor_id: user.id,
    action: 'member.invited',
    metadata: { email, role },
  })

  return { data: undefined, error: null }
}
