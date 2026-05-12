import { createClient } from '@/lib/supabase/server'
import { AppShell } from '@/components/layout/AppShell'
import { IS_PREVIEW, PREVIEW_USER, PREVIEW_WORKSPACES } from '@/lib/preview-data'
import type { WorkspaceMembershipRow } from '@/lib/supabase/types'
import type { WorkspaceWithRole } from '@/types'

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  if (IS_PREVIEW) {
    return (
      <AppShell user={PREVIEW_USER} workspaces={PREVIEW_WORKSPACES}>
        {children}
      </AppShell>
    )
  }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data: profile } = user
    ? await supabase
        .from('users')
        .select('id, username, display_name, avatar_url')
        .eq('id', user.id)
        .single()
    : { data: null }

  const { data: rawMemberships } = user
    ? await supabase
        .from('workspace_members')
        .select('role, joined_at, workspaces(id, slug, name, avatar_url)')
        .eq('user_id', user.id)
    : { data: null }

  const memberships = (rawMemberships ?? []) as unknown as WorkspaceMembershipRow[]

  const workspaces: WorkspaceWithRole[] = memberships.flatMap((m) =>
    m.workspaces
      ? [
          {
            ...m.workspaces,
            description: null,
            plan: 'free',
            updated_at: '',
            owner_id: '',
            role: m.role,
          },
        ]
      : []
  )

  return (
    <AppShell user={profile as Parameters<typeof AppShell>[0]['user']} workspaces={workspaces}>
      {children}
    </AppShell>
  )
}
