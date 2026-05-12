'use server'

import { createClient } from '@/lib/supabase/server'
import { requireAuth, requireProjectAccess } from '@/lib/auth/guards'
import { revalidatePath } from 'next/cache'
import type { ActionResult, CreateCommentInput } from '@/types'

/* eslint-disable @typescript-eslint/no-explicit-any */

export async function createComment(
  input: CreateCommentInput
): Promise<ActionResult<{ id: string }>> {
  const supabase = await createClient()
  const user = await requireAuth(supabase)

  const { data: rawVersion } = await (supabase as any)
    .from('track_versions')
    .select('track_id, tracks(project_id, projects(workspace_id))')
    .eq('id', input.version_id)
    .single()

  if (!rawVersion) return { data: null, error: 'Version not found.' }

  const version = rawVersion as {
    tracks: { project_id: string; projects: { workspace_id: string } | null } | null
  }

  if (!version.tracks) return { data: null, error: 'Track not found.' }

  await requireProjectAccess(supabase, user.id, version.tracks.project_id)

  const { data: commentData, error } = await (supabase as any)
    .from('comments')
    .insert({
      version_id: input.version_id,
      author_id: user.id,
      content: input.content,
      timestamp_ms: input.timestamp_ms ?? null,
      parent_id: input.parent_id ?? null,
    })
    .select('id')
    .single()

  if (error) return { data: null, error: 'Failed to create comment.' }

  if (version.tracks.projects) {
    await (supabase as any).from('activity_logs').insert({
      workspace_id: version.tracks.projects.workspace_id,
      project_id: version.tracks.project_id,
      actor_id: user.id,
      action: 'comment.created',
      metadata: {
        version_id: input.version_id,
        timestamp_ms: input.timestamp_ms,
      },
    })
  }

  revalidatePath(`/workspaces`)
  return { data: { id: (commentData as any).id }, error: null }
}

export async function deleteComment(commentId: string): Promise<ActionResult<void>> {
  const supabase = await createClient()
  const user = await requireAuth(supabase)

  const { data: rawComment } = await (supabase as any)
    .from('comments')
    .select('author_id')
    .eq('id', commentId)
    .is('deleted_at', null)
    .single()

  if (!rawComment) return { data: null, error: 'Comment not found.' }
  if ((rawComment as any).author_id !== user.id) {
    return { data: null, error: 'Not authorized.' }
  }

  const { error } = await (supabase as any)
    .from('comments')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', commentId)

  if (error) return { data: null, error: 'Failed to delete comment.' }

  revalidatePath(`/workspaces`)
  return { data: undefined, error: null }
}

export async function resolveComment(
  commentId: string,
  resolved: boolean
): Promise<ActionResult<void>> {
  const supabase = await createClient()
  await requireAuth(supabase)

  const { data: rawComment } = await (supabase as any)
    .from('comments')
    .select('id')
    .eq('id', commentId)
    .is('deleted_at', null)
    .single()

  if (!rawComment) return { data: null, error: 'Comment not found.' }

  const { error } = await (supabase as any)
    .from('comments')
    .update({ is_resolved: resolved })
    .eq('id', commentId)

  if (error) return { data: null, error: 'Failed to update comment.' }

  return { data: undefined, error: null }
}
