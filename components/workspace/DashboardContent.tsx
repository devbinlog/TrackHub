'use client'

import Link from 'next/link'
import { Plus, ArrowRight, Music2, Clock } from 'lucide-react'
import { formatRelativeTime, getInitials } from '@/lib/utils'
import type { WorkspaceWithRole, ActivityLog } from '@/types'
import { CreateWorkspaceDialog } from './CreateWorkspaceDialog'
import { useState } from 'react'

interface DashboardContentProps {
  workspaces: WorkspaceWithRole[]
  recentActivity: ActivityLog[]
}

export function DashboardContent({
  workspaces,
  recentActivity,
}: DashboardContentProps) {
  const [showCreate, setShowCreate] = useState(false)

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-8">
        <div>
          <h1
            className="text-2xl font-semibold tracking-tight"
            style={{ color: 'var(--th-text-primary)', letterSpacing: '-0.03em' }}
          >
            Dashboard
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--th-text-muted)' }}>
            Your workspaces and recent activity
          </p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all hover:opacity-90"
          style={{ background: 'var(--th-brand)', color: '#fff' }}
        >
          <Plus className="w-4 h-4" />
          New workspace
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Workspaces */}
        <div className="lg:col-span-2">
          <h2
            className="text-xs font-medium uppercase tracking-widest mb-3"
            style={{ color: 'var(--th-text-dim)' }}
          >
            Workspaces
          </h2>

          {workspaces.length === 0 ? (
            <EmptyWorkspaces onCreateClick={() => setShowCreate(true)} />
          ) : (
            <div className="flex flex-col gap-3">
              {workspaces.map((workspace) => (
                <WorkspaceCard key={workspace.id} workspace={workspace} />
              ))}
            </div>
          )}
        </div>

        {/* Activity */}
        <div>
          <h2
            className="text-xs font-medium uppercase tracking-widest mb-3"
            style={{ color: 'var(--th-text-dim)' }}
          >
            Recent activity
          </h2>

          {recentActivity.length === 0 ? (
            <div
              className="rounded-xl p-4 border text-center"
              style={{
                background: 'var(--th-bg-surface)',
                borderColor: 'var(--th-border-subtle)',
              }}
            >
              <Clock
                className="w-8 h-8 mx-auto mb-2"
                style={{ color: 'var(--th-text-dim)' }}
              />
              <p className="text-xs" style={{ color: 'var(--th-text-muted)' }}>
                No activity yet
              </p>
            </div>
          ) : (
            <div
              className="rounded-xl border overflow-hidden"
              style={{ borderColor: 'var(--th-border-subtle)' }}
            >
              {recentActivity.map((entry, i) => (
                <ActivityItem
                  key={entry.id}
                  entry={entry}
                  last={i === recentActivity.length - 1}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      <CreateWorkspaceDialog
        open={showCreate}
        onClose={() => setShowCreate(false)}
      />
    </div>
  )
}

function WorkspaceCard({ workspace }: { workspace: WorkspaceWithRole }) {
  return (
    <Link
      href={`/workspaces/${workspace.slug}`}
      className="group block rounded-xl p-4 border transition-all hover:border-opacity-100"
      style={{
        background: 'var(--th-bg-surface)',
        borderColor: 'var(--th-border-subtle)',
      }}
    >
      <div className="flex items-start gap-3">
        <div
          className="w-10 h-10 rounded-lg flex items-center justify-center text-sm font-bold shrink-0"
          style={{
            background: 'var(--th-brand-subtle)',
            color: 'var(--th-brand)',
          }}
        >
          {workspace.avatar_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={workspace.avatar_url}
              alt={workspace.name}
              className="w-full h-full rounded-lg object-cover"
            />
          ) : (
            getInitials(workspace.name, 'W')
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3
              className="font-medium text-sm truncate"
              style={{ color: 'var(--th-text-primary)' }}
            >
              {workspace.name}
            </h3>
            <span
              className="text-[11px] px-1.5 py-0.5 rounded capitalize"
              style={{
                background: 'var(--th-bg-interactive)',
                color: 'var(--th-text-muted)',
              }}
            >
              {workspace.role}
            </span>
          </div>
          {workspace.description && (
            <p
              className="text-xs mt-0.5 truncate"
              style={{ color: 'var(--th-text-muted)' }}
            >
              {workspace.description}
            </p>
          )}
        </div>
        <ArrowRight
          className="w-4 h-4 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
          style={{ color: 'var(--th-text-muted)' }}
        />
      </div>
    </Link>
  )
}

function ActivityItem({
  entry,
  last,
}: {
  entry: ActivityLog
  last: boolean
}) {
  return (
    <div
      className="flex items-start gap-3 px-4 py-3"
      style={{
        background: 'var(--th-bg-surface)',
        borderBottom: last ? 'none' : '1px solid var(--th-border-subtle)',
      }}
    >
      <div
        className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5"
        style={{
          background: 'var(--th-brand-dim)',
          color: 'var(--th-brand-hover)',
        }}
      >
        {getInitials(
          entry.actor?.display_name ?? entry.actor?.username ?? '?'
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs" style={{ color: 'var(--th-text-secondary)' }}>
          <span className="font-medium" style={{ color: 'var(--th-text-primary)' }}>
            {entry.actor?.display_name ?? entry.actor?.username}
          </span>{' '}
          {formatAction(entry.action)}
        </p>
        <p
          className="text-[11px] mt-0.5"
          style={{ color: 'var(--th-text-dim)' }}
        >
          {formatRelativeTime(entry.created_at)}
        </p>
      </div>
    </div>
  )
}

function EmptyWorkspaces({ onCreateClick }: { onCreateClick: () => void }) {
  return (
    <div
      className="rounded-xl p-10 border text-center"
      style={{
        background: 'var(--th-bg-surface)',
        borderColor: 'var(--th-border-subtle)',
      }}
    >
      <div
        className="w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-4"
        style={{ background: 'var(--th-brand-subtle)' }}
      >
        <Music2
          className="w-6 h-6"
          style={{ color: 'var(--th-brand)' }}
        />
      </div>
      <h3
        className="font-medium text-sm mb-2"
        style={{ color: 'var(--th-text-primary)' }}
      >
        No workspaces yet
      </h3>
      <p
        className="text-xs mb-6 max-w-xs mx-auto"
        style={{ color: 'var(--th-text-muted)' }}
      >
        Create a workspace to start organizing your music projects and
        collaborating with your team.
      </p>
      <button
        onClick={onCreateClick}
        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium"
        style={{ background: 'var(--th-brand)', color: '#fff' }}
      >
        <Plus className="w-4 h-4" />
        Create your first workspace
      </button>
    </div>
  )
}

function formatAction(action: string): string {
  const map: Record<string, string> = {
    'workspace.created': 'created a workspace',
    'project.created': 'created a project',
    'track.created': 'created a track',
    'version.uploaded': 'uploaded a new version',
    'comment.created': 'left a comment',
    'member.invited': 'invited a member',
    'member.joined': 'joined a workspace',
  }
  return map[action] ?? action.replace('.', ' ')
}
