'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Plus, ChevronLeft, Music, Clock, Tag, Activity } from 'lucide-react'
import { formatDuration, formatRelativeTime } from '@/lib/utils'
import type { WorkspaceRole } from '@/types/database'
import { TrackRow } from '@/components/track/TrackRow'
import { CreateTrackDialog } from '@/components/track/CreateTrackDialog'
import { AudioPlayer } from '@/components/audio/AudioPlayer'

interface ProjectContentProps {
  project: {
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
    workspace: { id: string; slug: string; name: string }
  }
  tracks: {
    id: string
    name: string
    description: string | null
    type: string
    color: string | null
    position: number
    created_at: string
    updated_at: string
    latest_version_id: string | null
    latest_version?: {
      id: string
      version_number: number
      label: string | null
      status: string
      duration_ms: number | null
      created_at: string
      file_assets?: { id: string; file_name: string; file_size: number; mime_type: string }[]
    } | null
  }[]
  userRole: WorkspaceRole
  userId: string
}

export function ProjectContent({
  project,
  tracks,
  userRole,
  userId,
}: ProjectContentProps) {
  const [showCreateTrack, setShowCreateTrack] = useState(false)
  const [activeVersionId, setActiveVersionId] = useState<string | null>(null)
  const canEdit = ['owner', 'admin', 'editor'].includes(userRole)

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div
        className="border-b px-6 py-4 shrink-0"
        style={{ borderColor: 'var(--th-border-subtle)' }}
      >
        <div className="flex items-center gap-2 mb-3">
          <Link
            href={`/workspaces/${project.workspace.slug}`}
            className="flex items-center gap-1 text-xs hover:opacity-80 transition-opacity"
            style={{ color: 'var(--th-text-muted)' }}
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            {project.workspace.name}
          </Link>
        </div>
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h1
                className="text-xl font-semibold tracking-tight"
                style={{
                  color: 'var(--th-text-primary)',
                  letterSpacing: '-0.025em',
                }}
              >
                {project.name}
              </h1>
              {project.status !== 'active' && (
                <span
                  className="text-[11px] px-1.5 py-0.5 rounded capitalize"
                  style={{
                    background: 'var(--th-bg-interactive)',
                    color: 'var(--th-text-muted)',
                  }}
                >
                  {project.status}
                </span>
              )}
            </div>
            {project.description && (
              <p
                className="text-sm mt-0.5"
                style={{ color: 'var(--th-text-muted)' }}
              >
                {project.description}
              </p>
            )}
            <div
              className="flex items-center gap-4 mt-2 text-xs"
              style={{ color: 'var(--th-text-dim)' }}
            >
              {project.bpm && (
                <span className="flex items-center gap-1">
                  <Activity className="w-3 h-3" />
                  {project.bpm} BPM
                </span>
              )}
              {project.key && (
                <span className="flex items-center gap-1">
                  <Music className="w-3 h-3" />
                  {project.key}
                </span>
              )}
              {project.genre && (
                <span className="flex items-center gap-1">
                  <Tag className="w-3 h-3" />
                  {project.genre}
                </span>
              )}
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                Updated {formatRelativeTime(project.updated_at)}
              </span>
            </div>
          </div>
          {canEdit && (
            <button
              onClick={() => setShowCreateTrack(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium shrink-0"
              style={{ background: 'var(--th-brand)', color: '#fff' }}
            >
              <Plus className="w-4 h-4" />
              Add track
            </button>
          )}
        </div>
      </div>

      {/* Track list */}
      <div className="flex-1 overflow-y-auto px-6 py-4">
        {tracks.length === 0 ? (
          <EmptyTracks
            canEdit={canEdit}
            onCreateClick={() => setShowCreateTrack(true)}
          />
        ) : (
          <div className="flex flex-col gap-2">
            {tracks.map((track) => (
              <TrackRow
                key={track.id}
                track={track}
                projectId={project.id}
                workspaceSlug={project.workspace.slug}
                canEdit={canEdit}
                onPlay={(versionId) => setActiveVersionId(versionId)}
                isPlaying={activeVersionId === track.latest_version_id}
              />
            ))}
          </div>
        )}
      </div>

      {/* Audio player bar */}
      {activeVersionId && (
        <AudioPlayer
          versionId={activeVersionId}
          onClose={() => setActiveVersionId(null)}
        />
      )}

      <CreateTrackDialog
        projectId={project.id}
        open={showCreateTrack}
        onClose={() => setShowCreateTrack(false)}
      />
    </div>
  )
}

function EmptyTracks({
  canEdit,
  onCreateClick,
}: {
  canEdit: boolean
  onCreateClick: () => void
}) {
  return (
    <div
      className="rounded-xl p-12 border text-center"
      style={{
        background: 'var(--th-bg-surface)',
        borderColor: 'var(--th-border-subtle)',
      }}
    >
      <div
        className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4"
        style={{ background: 'var(--th-bg-interactive)' }}
      >
        <Music className="w-7 h-7" style={{ color: 'var(--th-text-muted)' }} />
      </div>
      <h3
        className="font-medium text-sm mb-2"
        style={{ color: 'var(--th-text-primary)' }}
      >
        No tracks yet
      </h3>
      <p
        className="text-xs mb-6 max-w-sm mx-auto"
        style={{ color: 'var(--th-text-muted)' }}
      >
        Add your first track to start uploading audio versions and
        collaborating with your team.
      </p>
      {canEdit && (
        <button
          onClick={onCreateClick}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium"
          style={{ background: 'var(--th-brand)', color: '#fff' }}
        >
          <Plus className="w-4 h-4" />
          Add first track
        </button>
      )}
    </div>
  )
}
