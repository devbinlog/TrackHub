'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ChevronLeft, Upload } from 'lucide-react'
import type { WorkspaceRole } from '@/types/database'
import { VersionList } from './VersionList'
import { UploadVersionPanel } from './UploadVersionPanel'
import { AudioPlayer } from '@/components/audio/AudioPlayer'
import { CommentSection } from '@/components/audio/CommentSection'

interface TrackDetailContentProps {
  track: {
    id: string
    name: string
    description: string | null
    type: string
    color: string | null
    latest_version_id: string | null
    project: {
      id: string
      name: string
      workspace: { id: string; slug: string; name: string }
    }
  }
  versions: {
    id: string
    version_number: number
    label: string | null
    notes: string | null
    status: string
    duration_ms: number | null
    waveform_data?: number[] | null
    created_at: string
    uploader?: { id: string; username: string; display_name: string | null; avatar_url: string | null }[] | null
    file_assets?: { id: string; file_name: string; file_size: number; mime_type: string }[] | null
  }[]
  userRole: WorkspaceRole
  userId: string
  userProfile: { username: string; display_name: string | null; avatar_url: string | null }
}

export function TrackDetailContent({
  track,
  versions,
  userRole,
  userId,
  userProfile,
}: TrackDetailContentProps) {
  const [activeVersionId, setActiveVersionId] = useState<string | null>(
    versions.find((v) => v.status === 'ready')?.id ?? null
  )
  const [showUpload, setShowUpload] = useState(false)
  const canEdit = ['owner', 'admin', 'editor'].includes(userRole)

  const activeVersion = versions.find((v) => v.id === activeVersionId)

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div
        className="border-b px-6 py-4 shrink-0"
        style={{ borderColor: 'var(--th-border-subtle)' }}
      >
        <div className="flex items-center gap-2 mb-2">
          <Link
            href={`/workspaces/${track.project.workspace.slug}/projects/${track.project.id}`}
            className="flex items-center gap-1 text-xs hover:opacity-80 transition-opacity"
            style={{ color: 'var(--th-text-muted)' }}
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            {track.project.name}
          </Link>
        </div>
        <div className="flex items-center justify-between">
          <div>
            <h1
              className="text-xl font-semibold tracking-tight"
              style={{
                color: 'var(--th-text-primary)',
                letterSpacing: '-0.025em',
              }}
            >
              {track.name}
            </h1>
            {track.description && (
              <p
                className="text-sm mt-0.5"
                style={{ color: 'var(--th-text-muted)' }}
              >
                {track.description}
              </p>
            )}
            <div className="flex items-center gap-2 mt-1">
              <span
                className="text-xs px-2 py-0.5 rounded capitalize"
                style={{
                  background: 'var(--th-bg-interactive)',
                  color: 'var(--th-text-muted)',
                }}
              >
                {track.type}
              </span>
              <span
                className="text-xs"
                style={{ color: 'var(--th-text-dim)' }}
              >
                {versions.length} version{versions.length !== 1 ? 's' : ''}
              </span>
            </div>
          </div>
          {canEdit && (
            <button
              onClick={() => setShowUpload(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium"
              style={{ background: 'var(--th-brand)', color: '#fff' }}
            >
              <Upload className="w-4 h-4" />
              Upload version
            </button>
          )}
        </div>
      </div>

      {/* Main content area */}
      <div className="flex flex-col md:flex-row flex-1 overflow-hidden">
        {/* Version list — horizontal scroll on mobile, vertical sidebar on desktop */}
        <div
          className="md:w-72 md:border-r md:overflow-y-auto shrink-0 border-b md:border-b-0"
          style={{ borderColor: 'var(--th-border-subtle)' }}
        >
          <div
            className="px-4 py-3 border-b hidden md:block"
            style={{ borderColor: 'var(--th-border-subtle)' }}
          >
            <h2
              className="text-xs font-medium uppercase tracking-widest"
              style={{ color: 'var(--th-text-dim)' }}
            >
              Version history
            </h2>
          </div>
          {/* Mobile: horizontal scroll */}
          <div className="md:hidden overflow-x-auto">
            <VersionList
              versions={versions}
              activeVersionId={activeVersionId}
              onSelect={(id) => setActiveVersionId(id)}
              horizontal
            />
          </div>
          {/* Desktop: vertical list */}
          <div className="hidden md:block">
            <VersionList
              versions={versions}
              activeVersionId={activeVersionId}
              onSelect={(id) => setActiveVersionId(id)}
            />
          </div>
        </div>

        {/* Version detail + comments */}
        <div className="flex-1 overflow-y-auto min-h-0">
          {activeVersion ? (
            <CommentSection
              version={activeVersion}
              userId={userId}
              userProfile={userProfile}
              userRole={userRole}
              onTimestampClick={(ms) => {
                // Trigger player seek
              }}
            />
          ) : (
            <div className="flex flex-col items-center justify-center h-full">
              <p className="text-sm" style={{ color: 'var(--th-text-muted)' }}>
                {versions.length === 0
                  ? 'Upload your first version to get started.'
                  : 'Select a version to view details.'}
              </p>
              {canEdit && versions.length === 0 && (
                <button
                  onClick={() => setShowUpload(true)}
                  className="mt-4 flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium"
                  style={{ background: 'var(--th-brand)', color: '#fff' }}
                >
                  <Upload className="w-4 h-4" />
                  Upload first version
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Audio player */}
      {activeVersionId && (
        <AudioPlayer
          versionId={activeVersionId}
          trackName={track.name}
          waveformPeaks={activeVersion?.waveform_data}
          onClose={() => setActiveVersionId(null)}
        />
      )}

      {/* Upload panel */}
      {showUpload && (
        <UploadVersionPanel
          trackId={track.id}
          nextVersionNumber={versions.length + 1}
          onClose={() => setShowUpload(false)}
          onSuccess={(versionId) => {
            setShowUpload(false)
            setActiveVersionId(versionId)
          }}
        />
      )}
    </div>
  )
}
