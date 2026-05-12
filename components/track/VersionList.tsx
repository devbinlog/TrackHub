'use client'

import { Check, AlertCircle, Loader2, Music2 } from 'lucide-react'
import { formatDuration, formatRelativeTime, formatFileSize, getInitials } from '@/lib/utils'
import { cn } from '@/lib/utils'

interface Version {
  id: string
  version_number: number
  label: string | null
  notes: string | null
  status: string
  duration_ms: number | null
  created_at: string
  uploader?: { id: string; username: string; display_name: string | null; avatar_url: string | null }[] | null
  file_assets?: { id: string; file_name: string; file_size: number; mime_type: string }[] | null
}

interface VersionListProps {
  versions: Version[]
  activeVersionId: string | null
  onSelect: (id: string) => void
  horizontal?: boolean
}

export function VersionList({
  versions,
  activeVersionId,
  onSelect,
  horizontal,
}: VersionListProps) {
  if (versions.length === 0) {
    return (
      <div className="p-4 text-center">
        <Music2
          className="w-8 h-8 mx-auto mb-2"
          style={{ color: 'var(--th-text-dim)' }}
        />
        <p className="text-xs" style={{ color: 'var(--th-text-muted)' }}>
          No versions yet
        </p>
      </div>
    )
  }

  if (horizontal) {
    return (
      <div className="flex flex-row gap-2 px-4 py-3 min-w-0">
        {versions.map((version) => (
          <VersionChip
            key={version.id}
            version={version}
            active={activeVersionId === version.id}
            onClick={() => {
              if (version.status === 'ready') onSelect(version.id)
            }}
          />
        ))}
      </div>
    )
  }

  return (
    <div className="flex flex-col">
      {versions.map((version) => (
        <VersionItem
          key={version.id}
          version={version}
          active={activeVersionId === version.id}
          onClick={() => {
            if (version.status === 'ready') onSelect(version.id)
          }}
        />
      ))}
    </div>
  )
}

function VersionChip({
  version,
  active,
  onClick,
}: {
  version: Version
  active: boolean
  onClick: () => void
}) {
  const isReady = version.status === 'ready'
  return (
    <button
      onClick={onClick}
      disabled={!isReady}
      className={cn(
        'shrink-0 flex flex-col items-start px-3 py-2 rounded-xl border text-left transition-all',
        isReady && 'hover:opacity-90',
        !isReady && 'cursor-not-allowed opacity-60'
      )}
      style={{
        borderColor: active ? 'var(--th-brand)' : 'var(--th-border-default)',
        background: active ? 'var(--th-brand-subtle)' : 'var(--th-bg-interactive)',
        minWidth: '120px',
      }}
    >
      <span
        className="text-xs font-medium"
        style={{ color: active ? 'var(--th-brand-hover)' : 'var(--th-text-primary)' }}
      >
        v{version.version_number}
      </span>
      {version.label && (
        <span className="text-[11px] truncate max-w-[110px]" style={{ color: 'var(--th-text-dim)' }}>
          {version.label}
        </span>
      )}
      {version.duration_ms && (
        <span className="text-[11px]" style={{ color: 'var(--th-text-dim)' }}>
          {formatDuration(version.duration_ms)}
        </span>
      )}
    </button>
  )
}

function VersionItem({
  version,
  active,
  onClick,
}: {
  version: Version
  active: boolean
  onClick: () => void
}) {
  const uploader = version.uploader?.[0]
  const fileAsset = version.file_assets?.[0]
  const isReady = version.status === 'ready'

  return (
    <button
      onClick={onClick}
      disabled={!isReady}
      className={cn(
        'w-full text-left px-4 py-3 border-b transition-all',
        isReady && 'hover:opacity-90',
        !isReady && 'cursor-not-allowed opacity-60'
      )}
      style={{
        borderColor: 'var(--th-border-subtle)',
        background: active ? 'var(--th-brand-subtle)' : 'transparent',
      }}
    >
      <div className="flex items-start gap-2.5">
        {/* Status icon */}
        <div
          className="w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5"
          style={{
            background: active
              ? 'var(--th-brand)'
              : version.status === 'ready'
              ? 'var(--th-bg-interactive)'
              : 'var(--th-bg-interactive)',
          }}
        >
          {version.status === 'ready' ? (
            active ? (
              <span
                className="text-[9px] font-bold text-white"
              >
                v{version.version_number}
              </span>
            ) : (
              <span
                className="text-[9px] font-medium"
                style={{ color: 'var(--th-text-muted)' }}
              >
                v{version.version_number}
              </span>
            )
          ) : version.status === 'failed' ? (
            <AlertCircle className="w-3 h-3" style={{ color: 'var(--th-red)' }} />
          ) : (
            <Loader2 className="w-3 h-3 animate-spin" style={{ color: 'var(--th-text-muted)' }} />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <span
              className="text-xs font-medium"
              style={{
                color: active ? 'var(--th-brand-hover)' : 'var(--th-text-primary)',
              }}
            >
              Version {version.version_number}
            </span>
            {version.label && (
              <span
                className="text-[11px] px-1.5 py-0.5 rounded"
                style={{
                  background: 'var(--th-bg-interactive)',
                  color: 'var(--th-text-muted)',
                }}
              >
                {version.label}
              </span>
            )}
          </div>

          <div
            className="flex items-center gap-2 mt-0.5 text-[11px]"
            style={{ color: 'var(--th-text-dim)' }}
          >
            {version.duration_ms && (
              <span>{formatDuration(version.duration_ms)}</span>
            )}
            {fileAsset && <span>{formatFileSize(fileAsset.file_size)}</span>}
          </div>

          <div
            className="flex items-center gap-1.5 mt-1.5 text-[11px]"
            style={{ color: 'var(--th-text-dim)' }}
          >
            {uploader && (
              <span>{uploader.display_name ?? uploader.username}</span>
            )}
            <span>{formatRelativeTime(version.created_at)}</span>
          </div>

          {version.notes && (
            <p
              className="mt-1.5 text-[11px] leading-relaxed line-clamp-2"
              style={{ color: 'var(--th-text-muted)' }}
            >
              {version.notes}
            </p>
          )}
        </div>
      </div>
    </button>
  )
}
