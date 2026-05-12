'use client'

import { useState, useEffect } from 'react'
import { MessageSquare, Clock, Check, Trash2, Loader2 } from 'lucide-react'
import { formatRelativeTime, formatDuration, getInitials } from '@/lib/utils'
import { cn } from '@/lib/utils'
import { createComment, deleteComment, resolveComment } from '@/lib/actions/comment'
import { createClient } from '@/lib/supabase/client'
import { IS_PREVIEW, PREVIEW_COMMENTS } from '@/lib/preview-data'
import type { WorkspaceRole } from '@/types/database'

interface CommentData {
  id: string
  content: string
  timestamp_ms: number | null
  is_resolved: boolean
  created_at: string
  author_id: string
  author: { username: string; display_name: string | null; avatar_url: string | null } | null
}

interface UserProfile {
  username: string
  display_name: string | null
  avatar_url: string | null
}

interface CommentSectionProps {
  version: {
    id: string
    version_number: number
    label: string | null
    notes: string | null
    duration_ms: number | null
    created_at: string
    uploader?: { id: string; username: string; display_name: string | null; avatar_url: string | null }[] | null
  }
  userId: string
  userProfile: UserProfile
  userRole: WorkspaceRole
  onTimestampClick?: (ms: number) => void
  currentTimeMs?: number
}

export function CommentSection({
  version,
  userId,
  userProfile,
  onTimestampClick,
  currentTimeMs,
}: CommentSectionProps) {
  const [comments, setComments] = useState<CommentData[]>([])
  const [loading, setLoading] = useState(true)
  const [newComment, setNewComment] = useState('')
  const [includeTimestamp, setIncludeTimestamp] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const uploader = version.uploader?.[0]

  useEffect(() => {
    if (IS_PREVIEW) {
      setComments(PREVIEW_COMMENTS.filter((c) => c.version_id === version.id))
      setLoading(false)
      return
    }

    const supabase = createClient()
    setLoading(true)

    supabase
      .from('comments')
      .select('id, content, timestamp_ms, is_resolved, created_at, author_id, author:users(username, display_name, avatar_url)')
      .eq('version_id', version.id)
      .is('deleted_at', null)
      .order('created_at', { ascending: true })
      .then(({ data }) => {
        if (data) setComments(data as unknown as CommentData[])
        setLoading(false)
      })

    const channel = supabase
      .channel(`comments:${version.id}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'comments', filter: `version_id=eq.${version.id}` },
        async (payload) => {
          const { data } = await supabase
            .from('comments')
            .select('id, content, timestamp_ms, is_resolved, created_at, author_id, author:users(username, display_name, avatar_url)')
            .eq('id', (payload.new as { id: string }).id)
            .single()
          if (data) {
            const incoming = data as unknown as CommentData
            setComments((prev) => {
              if (prev.some((c) => c.id === incoming.id)) return prev
              return [...prev, incoming]
            })
          }
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'comments', filter: `version_id=eq.${version.id}` },
        (payload) => {
          const updated = payload.new as { id: string; is_resolved: boolean; deleted_at: string | null }
          if (updated.deleted_at) {
            setComments((prev) => prev.filter((c) => c.id !== updated.id))
          } else {
            setComments((prev) =>
              prev.map((c) => (c.id === updated.id ? { ...c, is_resolved: updated.is_resolved } : c))
            )
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [version.id])

  async function handleSubmitComment(e: React.FormEvent) {
    e.preventDefault()
    if (!newComment.trim()) return

    const timestamp = includeTimestamp && currentTimeMs !== undefined ? currentTimeMs : undefined

    // Optimistic update
    const tempId = `optimistic-${Date.now()}`
    const optimistic: CommentData = {
      id: tempId,
      content: newComment.trim(),
      timestamp_ms: timestamp ?? null,
      is_resolved: false,
      created_at: new Date().toISOString(),
      author_id: userId,
      author: userProfile,
    }
    setComments((prev) => [...prev, optimistic])
    setNewComment('')

    setSubmitting(true)
    const result = await createComment({
      version_id: version.id,
      content: optimistic.content,
      timestamp_ms: timestamp,
    })
    setSubmitting(false)

    if (result.error || !result.data) {
      // Roll back optimistic update on error
      setComments((prev) => prev.filter((c) => c.id !== tempId))
      setNewComment(optimistic.content)
    } else {
      // Replace temp ID with real ID; realtime INSERT will deduplicate
      setComments((prev) =>
        prev.map((c) => (c.id === tempId ? { ...c, id: result.data!.id } : c))
      )
    }
  }

  return (
    <div className="flex flex-col h-full">
      {/* Version metadata */}
      <div className="px-6 py-4 border-b" style={{ borderColor: 'var(--th-border-subtle)' }}>
        <div className="flex items-center gap-2 mb-1">
          <span className="text-sm font-medium" style={{ color: 'var(--th-text-primary)' }}>
            Version {version.version_number}
          </span>
          {version.label && (
            <span
              className="text-xs px-1.5 py-0.5 rounded"
              style={{ background: 'var(--th-bg-interactive)', color: 'var(--th-text-muted)' }}
            >
              {version.label}
            </span>
          )}
        </div>
        {version.notes && (
          <p className="text-sm leading-relaxed mb-2" style={{ color: 'var(--th-text-secondary)' }}>
            {version.notes}
          </p>
        )}
        <div className="flex items-center gap-3 text-xs" style={{ color: 'var(--th-text-dim)' }}>
          {uploader && <span>by {uploader.display_name ?? uploader.username}</span>}
          <span>{formatRelativeTime(version.created_at)}</span>
          {version.duration_ms && <span>{formatDuration(version.duration_ms)}</span>}
        </div>
      </div>

      {/* Comments list */}
      <div className="flex-1 overflow-y-auto px-6 py-4">
        <div className="flex items-center gap-2 mb-4">
          <MessageSquare className="w-4 h-4" style={{ color: 'var(--th-text-dim)' }} />
          <h3
            className="text-xs font-medium uppercase tracking-widest"
            style={{ color: 'var(--th-text-dim)' }}
          >
            Comments {!loading && `(${comments.length})`}
          </h3>
          {!IS_PREVIEW && (
            <span
              className="ml-auto text-[10px] px-1.5 py-0.5 rounded-full"
              style={{ background: 'rgba(39,197,90,0.12)', color: 'var(--th-green)' }}
            >
              Live
            </span>
          )}
        </div>

        {loading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="w-5 h-5 animate-spin" style={{ color: 'var(--th-text-dim)' }} />
          </div>
        ) : comments.length === 0 ? (
          <div className="text-center py-8">
            <MessageSquare className="w-8 h-8 mx-auto mb-2" style={{ color: 'var(--th-text-dim)' }} />
            <p className="text-xs" style={{ color: 'var(--th-text-muted)' }}>
              No comments yet. Be the first to leave feedback.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {comments.map((comment) => (
              <CommentItem
                key={comment.id}
                comment={comment}
                userId={userId}
                onTimestampClick={onTimestampClick}
                onDelete={async (id) => {
                  setComments((prev) => prev.filter((c) => c.id !== id))
                  await deleteComment(id)
                }}
                onResolve={async (id, resolved) => {
                  setComments((prev) =>
                    prev.map((c) => (c.id === id ? { ...c, is_resolved: resolved } : c))
                  )
                  await resolveComment(id, resolved)
                }}
              />
            ))}
          </div>
        )}
      </div>

      {/* New comment form */}
      <div className="border-t px-6 py-4 shrink-0" style={{ borderColor: 'var(--th-border-subtle)' }}>
        <form onSubmit={handleSubmitComment} className="flex flex-col gap-3">
          <textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Leave a comment..."
            rows={2}
            className={cn(
              'w-full px-3 py-2.5 rounded-lg text-sm outline-none transition-all border resize-none',
              'focus:ring-1 focus:ring-[var(--th-brand)]'
            )}
            style={{
              background: 'var(--th-bg-interactive)',
              borderColor: 'var(--th-border-default)',
              color: 'var(--th-text-primary)',
            }}
          />
          <div className="flex items-center justify-between">
            {currentTimeMs !== undefined && (
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeTimestamp}
                  onChange={(e) => setIncludeTimestamp(e.target.checked)}
                  className="rounded"
                  style={{ accentColor: 'var(--th-brand)' }}
                />
                <span className="text-xs flex items-center gap-1" style={{ color: 'var(--th-text-muted)' }}>
                  <Clock className="w-3 h-3" />
                  {formatDuration(currentTimeMs)}
                </span>
              </label>
            )}
            <button
              type="submit"
              disabled={!newComment.trim() || submitting}
              className="ml-auto flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium disabled:opacity-50"
              style={{ background: 'var(--th-brand)', color: '#fff' }}
            >
              {submitting && <Loader2 className="w-3 h-3 animate-spin" />}
              Comment
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function CommentItem({
  comment,
  userId,
  onTimestampClick,
  onDelete,
  onResolve,
}: {
  comment: CommentData
  userId: string
  onTimestampClick?: (ms: number) => void
  onDelete: (id: string) => void
  onResolve: (id: string, resolved: boolean) => void
}) {
  const isOwn = comment.author_id === userId
  const displayName = comment.author?.display_name ?? comment.author?.username ?? 'User'

  return (
    <div
      className={cn('rounded-xl p-4 border transition-all', comment.is_resolved && 'opacity-60')}
      style={{ background: 'var(--th-bg-surface)', borderColor: 'var(--th-border-subtle)' }}
    >
      <div className="flex items-start gap-3">
        <div
          className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-semibold shrink-0"
          style={{ background: 'var(--th-brand-dim)', color: 'var(--th-brand-hover)' }}
        >
          {getInitials(displayName)}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-medium" style={{ color: 'var(--th-text-secondary)' }}>
              {displayName}
            </span>
            {comment.timestamp_ms !== null && (
              <button
                onClick={() => onTimestampClick?.(comment.timestamp_ms!)}
                className="flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] font-medium transition-colors hover:opacity-80"
                style={{ background: 'var(--th-brand-subtle)', color: 'var(--th-brand)' }}
              >
                <Clock className="w-2.5 h-2.5" />
                {formatDuration(comment.timestamp_ms)}
              </button>
            )}
            <span className="text-[11px]" style={{ color: 'var(--th-text-dim)' }}>
              {formatRelativeTime(comment.created_at)}
            </span>
            {comment.is_resolved && (
              <span
                className="text-[11px] px-1.5 py-0.5 rounded flex items-center gap-1"
                style={{ background: 'rgba(39, 197, 90, 0.12)', color: 'var(--th-green)' }}
              >
                <Check className="w-2.5 h-2.5" />
                Resolved
              </span>
            )}
          </div>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--th-text-secondary)' }}>
            {comment.content}
          </p>
          <div className="flex items-center gap-2 mt-2">
            <button
              onClick={() => onResolve(comment.id, !comment.is_resolved)}
              className="text-[11px] flex items-center gap-1 hover:opacity-70 transition-opacity"
              style={{ color: 'var(--th-text-dim)' }}
            >
              <Check className="w-3 h-3" />
              {comment.is_resolved ? 'Unresolve' : 'Resolve'}
            </button>
            {isOwn && (
              <button
                onClick={() => onDelete(comment.id)}
                className="text-[11px] flex items-center gap-1 hover:opacity-70 transition-opacity"
                style={{ color: 'var(--th-text-dim)' }}
              >
                <Trash2 className="w-3 h-3" />
                Delete
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
