import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { MembersContent } from '@/components/workspace/MembersContent'
import {
  IS_PREVIEW,
  PREVIEW_WORKSPACE,
  PREVIEW_MEMBERS,
  PREVIEW_USER,
} from '@/lib/preview-data'
import type { WorkspaceRole } from '@/types/database'

interface PageProps {
  params: Promise<{ workspaceSlug: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { workspaceSlug } = await params
  return { title: `Members - ${workspaceSlug}` }
}

export default async function MembersPage({ params }: PageProps) {
  const { workspaceSlug } = await params

  if (IS_PREVIEW) {
    return (
      <MembersContent
        workspace={{ id: PREVIEW_WORKSPACE.id, slug: workspaceSlug, name: PREVIEW_WORKSPACE.name }}
        members={PREVIEW_MEMBERS}
        pendingInvitations={[
          { id: 'inv-1', email: 'newcollab@example.com', role: 'editor', created_at: '2026-05-11T00:00:00Z' },
        ]}
        currentUserId={PREVIEW_USER.id}
        userRole="owner"
      />
    )
  }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data: workspace } = await supabase
    .from('workspaces')
    .select('id, slug, name')
    .eq('slug', workspaceSlug)
    .is('deleted_at', null)
    .single()

  if (!workspace) notFound()
  const wsData = workspace as { id: string; slug: string; name: string }

  const { data: rawMyRole } = user
    ? await supabase
        .from('workspace_members')
        .select('role')
        .eq('workspace_id', wsData.id)
        .eq('user_id', user.id)
        .single()
    : { data: null }

  if (!rawMyRole) notFound()
  const myRole = (rawMyRole as { role: WorkspaceRole }).role

  const { data: rawMembers } = await supabase
    .from('workspace_members')
    .select('role, joined_at, user:users(id, username, display_name, avatar_url)')
    .eq('workspace_id', wsData.id)
    .order('joined_at', { ascending: true })

  type MemberRow = {
    role: WorkspaceRole
    joined_at: string
    user: { id: string; username: string; display_name: string | null; avatar_url: string | null } | null
  }
  const members = ((rawMembers ?? []) as unknown as MemberRow[]).flatMap((m) =>
    m.user
      ? [{ id: m.user.id, username: m.user.username, display_name: m.user.display_name, avatar_url: m.user.avatar_url, role: m.role, joined_at: m.joined_at }]
      : []
  )

  const { data: rawInvitations } = await supabase
    .from('invitations')
    .select('id, email, role, created_at')
    .eq('workspace_id', wsData.id)
    .eq('status', 'pending')
    .order('created_at', { ascending: false })

  type InvRow = { id: string; email: string; role: string; created_at: string }
  const invitations = (rawInvitations ?? []) as unknown as InvRow[]

  return (
    <MembersContent
      workspace={wsData}
      members={members}
      pendingInvitations={invitations}
      currentUserId={user?.id ?? ''}
      userRole={myRole}
    />
  )
}
