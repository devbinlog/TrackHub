import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import { DashboardContent } from '@/components/workspace/DashboardContent'
import { IS_PREVIEW, PREVIEW_WORKSPACES, PREVIEW_ACTIVITY } from '@/lib/preview-data'
import type { WorkspaceMembershipRow, ActivityLogRow } from '@/lib/supabase/types'
import type { WorkspaceWithRole, ActivityLog } from '@/types'

export const metadata: Metadata = {
  title: 'Dashboard',
}

export default async function DashboardPage() {
  if (IS_PREVIEW) {
    return (
      <DashboardContent
        workspaces={PREVIEW_WORKSPACES}
        recentActivity={PREVIEW_ACTIVITY}
      />
    )
  }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return (
      <DashboardContent workspaces={[]} recentActivity={[]} />
    )
  }

  const { data: rawMemberships } = await supabase
    .from('workspace_members')
    .select(
      'role, joined_at, workspaces(id, slug, name, description, avatar_url, plan, created_at, updated_at)'
    )
    .eq('user_id', user.id)
    .order('joined_at', { ascending: false })

  const memberships = (rawMemberships ?? []) as unknown as WorkspaceMembershipRow[]

  const workspaces: WorkspaceWithRole[] = memberships.flatMap((m) =>
    m.workspaces
      ? [{ ...m.workspaces, owner_id: '', role: m.role }]
      : []
  )

  const { data: rawActivity } = await supabase
    .from('activity_logs')
    .select('id, action, metadata, created_at, actor:users(username, display_name, avatar_url)')
    .in('workspace_id', workspaces.map((w) => w.id))
    .order('created_at', { ascending: false })
    .limit(10)

  const recentActivity = (rawActivity ?? []) as unknown as ActivityLogRow[]

  const typedActivity: ActivityLog[] = recentActivity.map((a) => ({
    id: a.id,
    workspace_id: '',
    project_id: null,
    track_id: null,
    actor_id: '',
    action: a.action,
    metadata: a.metadata,
    created_at: a.created_at,
    actor: a.actor
      ? {
          id: '',
          username: a.actor.username,
          display_name: a.actor.display_name,
          avatar_url: a.actor.avatar_url,
          bio: null,
          website: null,
          created_at: '',
        }
      : undefined,
  }))

  return (
    <DashboardContent
      workspaces={workspaces}
      recentActivity={typedActivity}
    />
  )
}
