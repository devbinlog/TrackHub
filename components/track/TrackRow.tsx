'use client'

import Link from 'next/link'
import { Play, Pause, Upload, ChevronRight, Music2 } from 'lucide-react'
import { formatDuration, formatFileSize, formatRelativeTime } from '@/lib/utils'
import { cn } from '@/lib/utils'

interface TrackRowProps {
  track: {
    id: string
    name: string
    description: string | null
    type: string
    color: string | null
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
  }
  projectId: string
  workspaceSlug: string
  canEdit: boolean
  onPlay: (versionId: string) => void
  isPlaying: boolean
}

const TRACK_TYPE_COLORS: Record<string, string> = {
  master: '#7c6af7',
  stem: '#27c55a',
  demo: '#f5b731',
  reference: '#4b8cf5',
  bounce: '#f24b4b',
}

export function TrackRow({
  track,
  projectId,
  workspaceSlug,
  canEdit,
  onPlay,
  isPlaying,
}: TrackRowProps) {
  const version = track.latest_version
  const hasVersion = version && version.status === 'ready'
  const color = track.color ?? TRACK_TYPE_COLORS[track.type] ?? '#6b6b7a'
  const fileAsset = version?.file_assets?.[0]

  function handlePlayPause(e: React.MouseEvent) {
    e.preventDefault()
    if (hasVersion && version) {
      onPlay(version.id)
    }
  }

  return (
    <div
      className="group flex items-center gap-4 rounded-xl px-4 py-3 border transition-all hover:border-opacity-100"
      style={{
        background: 'var(--th-bg-surface)',
        borderColor: isPlaying
          ? 'rgba(124, 106, 247, 0.4)'
          : 'var(--th-border-subtle)',
      }}
    >
      {/* Color indicator + play button */}
      <div className="relative shrink-0">
        <div
          className="w-9 h-9 rounded-lg flex items-center justify-center"
          style={{ background: `${color}20`, border: `1px solid ${color}40` }}
        >
          <Music2 className="w-4 h-4" style={{ color }} />
        </div>
        {hasVersion && (
          <button
            onClick={handlePlayPause}
            className="absolute inset-0 flex items-center justify-center rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
            style={{ background: color }}
          >
            {isPlaying ? (
              <Pause className="w-3.5 h-3.5 text-white" />
            ) : (
              <Play className="w-3.5 h-3.5 text-white" />
            )}
          </button>
        )}
      </div>

      {/* Track info */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span
            className="font-medium text-sm truncate"
            style={{ color: 'var(--th-text-primary)' }}
          >
            {track.name}
          </span>
          <span
            className="text-[11px] px-1.5 py-0.5 rounded capitalize shrink-0"
            style={{
              background: `${color}15`,
              color: color,
            }}
          >
            {track.type}
          </span>
          {isPlaying && (
            <span
              className="text-[11px] px-1.5 py-0.5 rounded animate-pulse"
              style={{
                background: 'var(--th-brand-subtle)',
                color: 'var(--th-brand)',
              }}
            >
              Playing
            </span>
          )}
        </div>
        {version ? (
          <div
            className="flex items-center gap-3 mt-0.5 text-[11px]"
            style={{ color: 'var(--th-text-dim)' }}
          >
            <span>v{version.version_number}</span>
            {version.label && <span>{version.label}</span>}
            {version.duration_ms && (
              <span>{formatDuration(version.duration_ms)}</span>
            )}
            {fileAsset && <span>{formatFileSize(fileAsset.file_size)}</span>}
            <span>{formatRelativeTime(version.created_at)}</span>
          </div>
        ) : (
          <p
            className="text-[11px] mt-0.5"
            style={{ color: 'var(--th-text-dim)' }}
          >
            No versions yet
          </p>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
        {canEdit && (
          <Link
            href={`/workspaces/${workspaceSlug}/projects/${projectId}/tracks/${track.id}`}
            className="p-1.5 rounded-lg transition-colors hover:opacity-80"
            style={{ color: 'var(--th-text-muted)' }}
            title="Upload version"
          >
            <Upload className="w-3.5 h-3.5" />
          </Link>
        )}
        <Link
          href={`/workspaces/${workspaceSlug}/projects/${projectId}/tracks/${track.id}`}
          className="p-1.5 rounded-lg transition-colors hover:opacity-80"
          style={{ color: 'var(--th-text-muted)' }}
          title="View track"
        >
          <ChevronRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  )
}
