'use server'

import { createClient } from '@/lib/supabase/server'
import { requireAuth, requireProjectAccess } from '@/lib/auth/guards'
import { revalidatePath } from 'next/cache'
import { validateAudioFile } from '@/lib/utils'
import type { ActionResult, CreateTrackInput } from '@/types'

/* eslint-disable @typescript-eslint/no-explicit-any */

export async function createTrack(
  projectId: string,
  input: CreateTrackInput
): Promise<ActionResult<{ id: string }>> {
  const supabase = await createClient()
  const user = await requireAuth(supabase)
  await requireProjectAccess(supabase, user.id, projectId, ['owner', 'editor'])

  const { data: project } = await (supabase as any)
    .from('projects')
    .select('workspace_id')
    .eq('id', projectId)
    .single()

  if (!project) return { data: null, error: 'Project not found.' }

  const { data: maxPosData } = await (supabase as any)
    .from('tracks')
    .select('position')
    .eq('project_id', projectId)
    .is('deleted_at', null)
    .order('position', { ascending: false })
    .limit(1)
    .maybeSingle()

  const position = ((maxPosData as any)?.position ?? -1) + 1

  const { data: trackData, error } = await (supabase as any)
    .from('tracks')
    .insert({
      project_id: projectId,
      created_by: user.id,
      name: input.name,
      description: input.description ?? null,
      type: input.type ?? 'master',
      color: input.color ?? null,
      position,
    })
    .select('id')
    .single()

  if (error) return { data: null, error: 'Failed to create track.' }

  await (supabase as any).from('activity_logs').insert({
    workspace_id: (project as any).workspace_id,
    project_id: projectId,
    track_id: (trackData as any).id,
    actor_id: user.id,
    action: 'track.created',
    metadata: { name: input.name },
  })

  revalidatePath(`/workspaces`)
  return { data: { id: (trackData as any).id }, error: null }
}

export async function uploadTrackVersion(
  trackId: string,
  formData: FormData
): Promise<ActionResult<{ versionId: string }>> {
  const supabase = await createClient()
  const user = await requireAuth(supabase)

  const file = formData.get('file') as File | null
  const label = formData.get('label') as string | null
  const notes = formData.get('notes') as string | null
  const waveformRaw = formData.get('waveform') as string | null
  const waveformData: number[] | null = waveformRaw ? JSON.parse(waveformRaw) : null

  if (!file) return { data: null, error: 'No file provided.' }

  const validationError = validateAudioFile(file)
  if (validationError) return { data: null, error: validationError }

  const { data: rawTrack } = await (supabase as any)
    .from('tracks')
    .select('project_id, name, projects(workspace_id)')
    .eq('id', trackId)
    .is('deleted_at', null)
    .single()

  if (!rawTrack) return { data: null, error: 'Track not found.' }

  const track = rawTrack as { project_id: string; projects: { workspace_id: string } | null }
  await requireProjectAccess(supabase, user.id, track.project_id, ['owner', 'editor'])
  if (!track.projects) return { data: null, error: 'Project not found.' }

  const { count } = await (supabase as any)
    .from('track_versions')
    .select('id', { count: 'exact', head: true })
    .eq('track_id', trackId)

  const versionNumber = ((count as number) ?? 0) + 1

  const { data: versionData, error: versionError } = await (supabase as any)
    .from('track_versions')
    .insert({
      track_id: trackId,
      uploaded_by: user.id,
      version_number: versionNumber,
      label: label || null,
      notes: notes || null,
      status: 'pending',
      waveform_data: waveformData,
    })
    .select('id')
    .single()

  if (versionError) return { data: null, error: 'Failed to create version record.' }

  const version = versionData as { id: string }
  const storagePath = `workspaces/${track.projects.workspace_id}/projects/${track.project_id}/tracks/${trackId}/versions/${version.id}/${file.name}`

  const { error: uploadError } = await supabase.storage
    .from('trackhub-audio')
    .upload(storagePath, file, { contentType: file.type, upsert: false })

  if (uploadError) {
    await (supabase as any)
      .from('track_versions')
      .update({ status: 'failed' })
      .eq('id', version.id)
    return { data: null, error: 'Upload failed. Please try again.' }
  }

  const arrayBuffer = await file.arrayBuffer()
  const hashBuffer = await crypto.subtle.digest('SHA-256', arrayBuffer)
  const checksum = Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')

  await (supabase as any).from('file_assets').insert({
    version_id: version.id,
    storage_path: storagePath,
    file_name: file.name,
    file_size: file.size,
    mime_type: file.type,
    checksum,
  })

  await (supabase as any)
    .from('track_versions')
    .update({ status: 'ready' })
    .eq('id', version.id)

  await (supabase as any)
    .from('tracks')
    .update({ latest_version_id: version.id })
    .eq('id', trackId)

  await (supabase as any).from('activity_logs').insert({
    workspace_id: track.projects.workspace_id,
    project_id: track.project_id,
    track_id: trackId,
    actor_id: user.id,
    action: 'version.uploaded',
    metadata: { version_number: versionNumber, file_name: file.name, file_size: file.size },
  })

  revalidatePath(`/workspaces`)
  return { data: { versionId: version.id }, error: null }
}

export async function generateSignedUrl(
  versionId: string
): Promise<ActionResult<{ url: string }>> {
  const supabase = await createClient()
  const user = await requireAuth(supabase)

  const { data: rawVersion } = await (supabase as any)
    .from('track_versions')
    .select('track_id, file_assets(storage_path), tracks(project_id)')
    .eq('id', versionId)
    .eq('status', 'ready')
    .single()

  if (!rawVersion) return { data: null, error: 'Version not found.' }

  const version = rawVersion as {
    tracks: { project_id: string } | null
    file_assets: { storage_path: string }[] | null
  }

  if (!version.tracks || !version.file_assets?.[0]) {
    return { data: null, error: 'File not found.' }
  }

  await requireProjectAccess(supabase, user.id, version.tracks.project_id)

  const { data: signedUrlData, error } = await supabase.storage
    .from('trackhub-audio')
    .createSignedUrl(version.file_assets[0].storage_path, 900)

  if (error || !signedUrlData?.signedUrl) {
    return { data: null, error: 'Failed to generate access URL.' }
  }

  return { data: { url: signedUrlData.signedUrl }, error: null }
}
