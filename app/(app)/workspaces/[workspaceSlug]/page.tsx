import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { WorkspaceContent } from '@/components/workspace/WorkspaceContent'
import {
  IS_PREVIEW,
  PREVIEW_WORKSPACE,
  PREVIEW_PROJECTS,
  PREVIEW_MEMBERS,
} from '@/lib/preview-data'
import type { MemberWithUser } from '@/lib/supabase/types'
import type { WorkspaceRole } from '@/types/database'

interface PageProps {
  params: Promise<{ workspaceSlug: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { workspaceSlug } = await params
  return { title: workspaceSlug }
}

export default async function WorkspacePage({ params }: PageProps) {
  const { workspaceSlug } = await params

  if (IS_PREVIEW) {
    const ws = workspaceSlug === PREVIEW_WORKSPACE.slug
      ? PREVIEW_WORKSPACE
      : { ...PREVIEW_WORKSPACE, slug: workspaceSlug, name: workspaceSlug }
    return (
      <WorkspaceContent
        workspace={ws as Parameters<typeof WorkspaceContent>[0]['workspace']}
        userRole="owner"
        projects={PREVIEW_PROJECTS as Parameters<typeof WorkspaceContent>[0]['projects']}
        members={PREVIEW_MEMBERS}
      />
    )
  }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data: workspace } = await supabase
    .from('workspaces')
    .select('id, slug, name, description, avatar_url, plan, created_at')
    .eq('slug', workspaceSlug)
    .is('deleted_at', null)
    .single()

  if (!workspace) notFound()

  const wsId = (workspace as { id: string }).id

  const { data: rawMembership } = user
    ? await supabase
        .from('workspace_members')
        .select('role')
        .eq('workspace_id', wsId)
        .eq('user_id', user.id)
        .single()
    : { data: null }

  if (!rawMembership) notFound()

  const membershipData = rawMembership as { role: WorkspaceRole }

  const { data: projects } = await supabase
    .from('projects')
    .select('id, name, description, status, cover_url, bpm, key, genre, created_at, updated_at')
    .eq('workspace_id', wsId)
    .is('deleted_at', null)
    .order('updated_at', { ascending: false })

  const { data: rawMembers } = await supabase
    .from('workspace_members')
    .select('role, joined_at, user:users(id, username, display_name, avatar_url)')
    .eq('workspace_id', wsId)
    .order('joined_at', { ascending: true })

  const members = (rawMembers ?? []) as unknown as MemberWithUser[]

  const typedMembers = members.flatMap((m) =>
    m.user
      ? [
          {
            id: m.user.id,
            username: m.user.username,
            display_name: m.user.display_name,
            avatar_url: m.user.avatar_url,
            role: m.role,
            joined_at: m.joined_at,
          },
        ]
      : []
  )

  return (
    <WorkspaceContent
      workspace={workspace as Parameters<typeof WorkspaceContent>[0]['workspace']}
      userRole={membershipData.role}
      projects={(projects ?? []) as Parameters<typeof WorkspaceContent>[0]['projects']}
      members={typedMembers}
    />
  )
}
