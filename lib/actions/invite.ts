'use server'

import { createClient } from '@/lib/supabase/server'
import { requireAuth } from '@/lib/auth/guards'
import { revalidatePath } from 'next/cache'
import type { ActionResult } from '@/types'

export interface InvitationDetails {
  id: string
  email: string
  role: string
  workspace: {
    id: string
    slug: string
    name: string
    avatar_url: string | null
  }
  inviter: {
    display_name: string | null
    username: string
    avatar_url: string | null
  } | null
  expires_at: string
}

export async function getInvitationByToken(
  token: string
): Promise<ActionResult<InvitationDetails>> {
  const supabase = await createClient()

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: raw, error } = await (supabase as any)
    .from('invitations')
    .select(
      'id, email, role, expires_at, workspace:workspaces(id, slug, name, avatar_url), inviter:users!invitations_invited_by_fkey(display_name, username, avatar_url)'
    )
    .eq('token', token)
    .eq('status', 'pending')
    .single()

  if (error || !raw) {
    return { data: null, error: 'Invitation not found or already used.' }
  }

  const inv = raw as InvitationDetails & { expires_at: string }

  if (new Date(inv.expires_at) < new Date()) {
    return { data: null, error: 'This invitation has expired.' }
  }

  return { data: inv, error: null }
}

export async function acceptInvitation(token: string): Promise<ActionResult<{ workspaceSlug: string }>> {
  const supabase = await createClient()
  const user = await requireAuth(supabase)

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: raw } = await (supabase as any)
    .from('invitations')
    .select('id, email, role, workspace_id, expires_at, workspace:workspaces(id, slug, name)')
    .eq('token', token)
    .eq('status', 'pending')
    .single()

  if (!raw) return { data: null, error: 'Invitation not found or already used.' }

  const inv = raw as {
    id: string
    email: string
    role: string
    workspace_id: string
    expires_at: string
    workspace: { id: string; slug: string; name: string }
  }

  if (new Date(inv.expires_at) < new Date()) {
    return { data: null, error: 'This invitation has expired.' }
  }

  // Check not already a member
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: existing } = await (supabase as any)
    .from('workspace_members')
    .select('id')
    .eq('workspace_id', inv.workspace_id)
    .eq('user_id', user.id)
    .maybeSingle()

  if (existing) {
    // Mark invite used, return slug
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase as any)
      .from('invitations')
      .update({ status: 'accepted' })
      .eq('id', inv.id)
    return { data: { workspaceSlug: inv.workspace.slug }, error: null }
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await (supabase as any).from('workspace_members').insert({
    workspace_id: inv.workspace_id,
    user_id: user.id,
    role: inv.role,
  })

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await (supabase as any)
    .from('invitations')
    .update({ status: 'accepted' })
    .eq('id', inv.id)

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await (supabase as any).from('activity_logs').insert({
    workspace_id: inv.workspace_id,
    actor_id: user.id,
    action: 'member.joined',
    metadata: { role: inv.role },
  })

  revalidatePath('/dashboard')
  revalidatePath(`/workspaces/${inv.workspace.slug}`)

  return { data: { workspaceSlug: inv.workspace.slug }, error: null }
}

export async function declineInvitation(token: string): Promise<ActionResult<void>> {
  const supabase = await createClient()

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any)
    .from('invitations')
    .update({ status: 'declined' })
    .eq('token', token)
    .eq('status', 'pending')

  if (error) return { data: null, error: 'Failed to decline invitation.' }
  return { data: undefined, error: null }
}
