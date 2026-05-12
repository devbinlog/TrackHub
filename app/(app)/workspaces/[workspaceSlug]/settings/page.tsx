import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { WorkspaceSettingsContent } from '@/components/workspace/WorkspaceSettingsContent'
import { IS_PREVIEW, PREVIEW_WORKSPACE } from '@/lib/preview-data'
import type { WorkspaceRole } from '@/types/database'

interface PageProps {
  params: Promise<{ workspaceSlug: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { workspaceSlug } = await params
  return { title: `Settings - ${workspaceSlug}` }
}

export default async function WorkspaceSettingsPage({ params }: PageProps) {
  const { workspaceSlug } = await params

  if (IS_PREVIEW) {
    return (
      <WorkspaceSettingsContent
        workspace={{
          id: PREVIEW_WORKSPACE.id,
          slug: workspaceSlug,
          name: PREVIEW_WORKSPACE.name,
          description: PREVIEW_WORKSPACE.description,
          plan: PREVIEW_WORKSPACE.plan,
        }}
      />
    )
  }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data: workspace } = await supabase
    .from('workspaces')
    .select('id, slug, name, description, plan')
    .eq('slug', workspaceSlug)
    .is('deleted_at', null)
    .single()

  if (!workspace) notFound()
  const ws = workspace as { id: string; slug: string; name: string; description: string | null; plan: string }

  const { data: rawMyRole } = user
    ? await supabase
        .from('workspace_members')
        .select('role')
        .eq('workspace_id', ws.id)
        .eq('user_id', user.id)
        .single()
    : { data: null }

  if (!rawMyRole) notFound()
  const myRole = (rawMyRole as { role: WorkspaceRole }).role
  if (myRole !== 'owner') notFound()

  return <WorkspaceSettingsContent workspace={ws} />
}
