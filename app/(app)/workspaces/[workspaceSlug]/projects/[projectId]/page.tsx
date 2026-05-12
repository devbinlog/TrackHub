import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { ProjectContent } from '@/components/project/ProjectContent'
import {
  IS_PREVIEW,
  PREVIEW_WORKSPACE,
  PREVIEW_PROJECTS,
  PREVIEW_TRACKS,
} from '@/lib/preview-data'
import type { TrackWithVersionRow } from '@/lib/supabase/types'
import type { WorkspaceRole } from '@/types/database'

interface PageProps {
  params: Promise<{ workspaceSlug: string; projectId: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { projectId } = await params
  if (IS_PREVIEW) {
    const proj = PREVIEW_PROJECTS.find((p) => p.id === projectId) ?? PREVIEW_PROJECTS[0]
    return { title: proj.name }
  }
  const supabase = await createClient()
  const { data } = await supabase.from('projects').select('name').eq('id', projectId).single()
  const row = data as { name: string } | null
  return { title: row?.name ?? 'Project' }
}

export default async function ProjectPage({ params }: PageProps) {
  const { workspaceSlug, projectId } = await params

  if (IS_PREVIEW) {
    const project = PREVIEW_PROJECTS.find((p) => p.id === projectId) ?? PREVIEW_PROJECTS[0]
    return (
      <ProjectContent
        project={{ ...project, workspace: { id: PREVIEW_WORKSPACE.id, slug: workspaceSlug, name: PREVIEW_WORKSPACE.name } }}
        tracks={PREVIEW_TRACKS}
        userRole="owner"
        userId="preview-user"
      />
    )
  }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data: rawProject } = await supabase
    .from('projects')
    .select(
      'id, name, description, status, cover_url, bpm, key, genre, created_at, updated_at, workspace:workspaces(id, slug, name)'
    )
    .eq('id', projectId)
    .is('deleted_at', null)
    .single()

  if (!rawProject) notFound()

  const project = rawProject as unknown as {
    id: string
    name: string
    description: string | null
    status: string
    cover_url: string | null
    bpm: number | null
    key: string | null
    genre: string | null
    created_at: string
    updated_at: string
    workspace: { id: string; slug: string; name: string } | null
  }

  if (!project.workspace || project.workspace.slug !== workspaceSlug) notFound()

  const { data: rawMembership } = user
    ? await supabase
        .from('workspace_members')
        .select('role')
        .eq('workspace_id', project.workspace.id)
        .eq('user_id', user.id)
        .single()
    : { data: null }

  if (!rawMembership) notFound()

  const membership = rawMembership as { role: WorkspaceRole }

  const { data: rawTracks } = await supabase
    .from('tracks')
    .select(
      `id, name, description, type, color, position, created_at, updated_at, latest_version_id,
       latest_version:track_versions!tracks_latest_version_id_fkey(
         id, version_number, label, status, duration_ms, created_at,
         file_assets(id, file_name, file_size, mime_type)
       )`
    )
    .eq('project_id', projectId)
    .is('deleted_at', null)
    .order('position', { ascending: true })

  const tracks = (rawTracks ?? []) as unknown as TrackWithVersionRow[]

  return (
    <ProjectContent
      project={{ ...project, workspace: project.workspace }}
      tracks={tracks}
      userRole={membership.role}
      userId={user!.id}
    />
  )
}
