import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { TrackDetailContent } from '@/components/track/TrackDetailContent'
import {
  IS_PREVIEW,
  PREVIEW_WORKSPACE,
  PREVIEW_TRACKS,
  PREVIEW_VERSIONS,
  previewTrack,
} from '@/lib/preview-data'
import type { VersionWithDetailsRow } from '@/lib/supabase/types'
import type { WorkspaceRole } from '@/types/database'

interface PageProps {
  params: Promise<{
    workspaceSlug: string
    projectId: string
    trackId: string
  }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { trackId } = await params
  if (IS_PREVIEW) {
    const t = previewTrack(trackId)
    return { title: t.name }
  }
  const supabase = await createClient()
  const { data } = await supabase.from('tracks').select('name').eq('id', trackId).single()
  const row = data as { name: string } | null
  return { title: row?.name ?? 'Track' }
}

export default async function TrackPage({ params }: PageProps) {
  const { workspaceSlug, projectId, trackId } = await params

  if (IS_PREVIEW) {
    const track = previewTrack(trackId)
    return (
      <TrackDetailContent
        track={{
          ...track,
          project: {
            id: projectId,
            name: 'Midnight Drive',
            workspace: { id: PREVIEW_WORKSPACE.id, slug: workspaceSlug, name: PREVIEW_WORKSPACE.name },
          },
        }}
        versions={PREVIEW_VERSIONS}
        userRole="owner"
        userId="preview-user"
        userProfile={{ username: 'kimproducer', display_name: 'Kim Producer', avatar_url: null }}
      />
    )
  }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  /* eslint-disable @typescript-eslint/no-explicit-any */
  const { data: rawProfile } = user
    ? await (supabase as any).from('users').select('username, display_name, avatar_url').eq('id', user.id).single()
    : { data: null }

  const userProfile = (rawProfile as { username: string; display_name: string | null; avatar_url: string | null } | null) ?? {
    username: 'user',
    display_name: null,
    avatar_url: null,
  }
  /* eslint-enable @typescript-eslint/no-explicit-any */

  const { data: rawTrack } = await supabase
    .from('tracks')
    .select(
      'id, name, description, type, color, position, created_at, latest_version_id, project:projects(id, name, workspace:workspaces(id, slug, name))'
    )
    .eq('id', trackId)
    .is('deleted_at', null)
    .single()

  if (!rawTrack) notFound()

  const track = rawTrack as unknown as {
    id: string
    name: string
    description: string | null
    type: string
    color: string | null
    position: number
    created_at: string
    latest_version_id: string | null
    project: {
      id: string
      name: string
      workspace: { id: string; slug: string; name: string } | null
    } | null
  }

  if (!track.project || !track.project.workspace || track.project.workspace.slug !== workspaceSlug) {
    notFound()
  }
  if (track.project.id !== projectId) notFound()

  const { data: rawMembership } = user
    ? await supabase
        .from('workspace_members')
        .select('role')
        .eq('workspace_id', track.project.workspace.id)
        .eq('user_id', user.id)
        .single()
    : { data: null }

  if (!rawMembership) notFound()

  const membership = rawMembership as { role: WorkspaceRole }

  const { data: rawVersions } = await supabase
    .from('track_versions')
    .select(
      'id, version_number, label, notes, status, duration_ms, waveform_data, created_at, updated_at, uploader:users(id, username, display_name, avatar_url), file_assets(id, file_name, file_size, mime_type)'
    )
    .eq('track_id', trackId)
    .order('version_number', { ascending: false })

  const versions = (rawVersions ?? []) as unknown as VersionWithDetailsRow[]

  return (
    <TrackDetailContent
      track={{
        ...track,
        project: {
          id: track.project.id,
          name: track.project.name,
          workspace: track.project.workspace,
        },
      }}
      versions={versions}
      userRole={membership.role}
      userId={user!.id}
      userProfile={userProfile}
    />
  )
}
