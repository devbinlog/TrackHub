'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  Plus,
  Folder,
  Users,
  ArrowRight,
  Music,
  Settings,
} from 'lucide-react'
import { formatRelativeTime, getInitials } from '@/lib/utils'
import type { WorkspaceRole } from '@/types/database'
import { CreateProjectDialog } from '@/components/project/CreateProjectDialog'

interface WorkspaceContentProps {
  workspace: {
    id: string
    slug: string
    name: string
    description: string | null
    avatar_url: string | null
    plan: string
    created_at: string
  }
  userRole: WorkspaceRole
  projects: {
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
  }[]
  members: {
    id: string
    username: string
    display_name: string | null
    avatar_url: string | null
    role: WorkspaceRole
    joined_at: string
  }[]
}

export function WorkspaceContent({
  workspace,
  userRole,
  projects,
  members,
}: WorkspaceContentProps) {
  const [showCreateProject, setShowCreateProject] = useState(false)
  const canEdit = ['owner', 'admin', 'editor'].includes(userRole)

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      {/* Workspace header */}
      <div className="flex flex-wrap items-start justify-between gap-3 mb-8">
        <div className="flex items-start gap-4">
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center text-lg font-bold shrink-0"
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
                className="w-full h-full rounded-xl object-cover"
              />
            ) : (
              getInitials(workspace.name, 'W')
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1
                className="text-2xl font-semibold tracking-tight"
                style={{
                  color: 'var(--th-text-primary)',
                  letterSpacing: '-0.03em',
                }}
              >
                {workspace.name}
              </h1>
              <span
                className="text-[11px] px-1.5 py-0.5 rounded capitalize"
                style={{
                  background: 'var(--th-bg-interactive)',
                  color: 'var(--th-text-muted)',
                }}
              >
                {userRole}
              </span>
            </div>
            {workspace.description && (
              <p
                className="text-sm mt-1"
                style={{ color: 'var(--th-text-muted)' }}
              >
                {workspace.description}
              </p>
            )}
            <p
              className="text-xs mt-1"
              style={{ color: 'var(--th-text-dim)' }}
            >
              {members.length} member{members.length !== 1 ? 's' : ''}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {userRole === 'owner' && (
            <Link
              href={`/workspaces/${workspace.slug}/settings`}
              className="p-2 rounded-lg border transition-all hover:opacity-80"
              style={{
                borderColor: 'var(--th-border-default)',
                color: 'var(--th-text-muted)',
                background: 'transparent',
              }}
            >
              <Settings className="w-4 h-4" />
            </Link>
          )}
          {canEdit && (
            <button
              onClick={() => setShowCreateProject(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium"
              style={{ background: 'var(--th-brand)', color: '#fff' }}
            >
              <Plus className="w-4 h-4" />
              New project
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Projects */}
        <div className="lg:col-span-2">
          <h2
            className="text-xs font-medium uppercase tracking-widest mb-3"
            style={{ color: 'var(--th-text-dim)' }}
          >
            Projects ({projects.length})
          </h2>

          {projects.length === 0 ? (
            <EmptyProjects
              canEdit={canEdit}
              onCreateClick={() => setShowCreateProject(true)}
            />
          ) : (
            <div className="flex flex-col gap-3">
              {projects.map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  workspaceSlug={workspace.slug}
                />
              ))}
            </div>
          )}
        </div>

        {/* Members */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2
              className="text-xs font-medium uppercase tracking-widest"
              style={{ color: 'var(--th-text-dim)' }}
            >
              Members
            </h2>
            {['owner', 'admin'].includes(userRole) && (
              <Link
                href={`/workspaces/${workspace.slug}/members`}
                className="text-xs hover:opacity-80 transition-opacity"
                style={{ color: 'var(--th-brand)' }}
              >
                Manage
              </Link>
            )}
          </div>
          <div
            className="rounded-xl border overflow-hidden"
            style={{ borderColor: 'var(--th-border-subtle)' }}
          >
            {members.map((member, i) => (
              <MemberRow
                key={member.id}
                member={member}
                last={i === members.length - 1}
              />
            ))}
          </div>
        </div>
      </div>

      <CreateProjectDialog
        workspaceId={workspace.id}
        open={showCreateProject}
        onClose={() => setShowCreateProject(false)}
      />
    </div>
  )
}

function ProjectCard({
  project,
  workspaceSlug,
}: {
  project: WorkspaceContentProps['projects'][0]
  workspaceSlug: string
}) {
  return (
    <Link
      href={`/workspaces/${workspaceSlug}/projects/${project.id}`}
      className="group block rounded-xl p-4 border transition-all hover:border-opacity-100"
      style={{
        background: 'var(--th-bg-surface)',
        borderColor: 'var(--th-border-subtle)',
      }}
    >
      <div className="flex items-start gap-3">
        <div
          className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
          style={{ background: 'var(--th-bg-interactive)' }}
        >
          {project.cover_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={project.cover_url}
              alt={project.name}
              className="w-full h-full rounded-lg object-cover"
            />
          ) : (
            <Music
              className="w-5 h-5"
              style={{ color: 'var(--th-text-muted)' }}
            />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h3
              className="font-medium text-sm"
              style={{ color: 'var(--th-text-primary)' }}
            >
              {project.name}
            </h3>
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
              className="text-xs mt-0.5 truncate"
              style={{ color: 'var(--th-text-muted)' }}
            >
              {project.description}
            </p>
          )}
          <div
            className="flex items-center gap-3 mt-1.5 text-[11px]"
            style={{ color: 'var(--th-text-dim)' }}
          >
            {project.bpm && <span>{project.bpm} BPM</span>}
            {project.key && <span>Key of {project.key}</span>}
            {project.genre && <span>{project.genre}</span>}
            <span>Updated {formatRelativeTime(project.updated_at)}</span>
          </div>
        </div>
        <ArrowRight
          className="w-4 h-4 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
          style={{ color: 'var(--th-text-muted)' }}
        />
      </div>
    </Link>
  )
}

function MemberRow({
  member,
  last,
}: {
  member: WorkspaceContentProps['members'][0]
  last: boolean
}) {
  return (
    <div
      className="flex items-center gap-3 px-4 py-3"
      style={{
        background: 'var(--th-bg-surface)',
        borderBottom: last ? 'none' : '1px solid var(--th-border-subtle)',
      }}
    >
      <div
        className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-semibold shrink-0"
        style={{
          background: 'var(--th-brand-dim)',
          color: 'var(--th-brand-hover)',
        }}
      >
        {member.avatar_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={member.avatar_url}
            alt={member.username}
            className="w-full h-full rounded-full object-cover"
          />
        ) : (
          getInitials(member.display_name ?? member.username)
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p
          className="text-xs font-medium truncate"
          style={{ color: 'var(--th-text-primary)' }}
        >
          {member.display_name ?? member.username}
        </p>
      </div>
      <span
        className="text-[11px] px-1.5 py-0.5 rounded capitalize shrink-0"
        style={{
          background: 'var(--th-bg-interactive)',
          color: 'var(--th-text-muted)',
        }}
      >
        {member.role}
      </span>
    </div>
  )
}

function EmptyProjects({
  canEdit,
  onCreateClick,
}: {
  canEdit: boolean
  onCreateClick: () => void
}) {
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
        style={{ background: 'var(--th-bg-interactive)' }}
      >
        <Folder
          className="w-6 h-6"
          style={{ color: 'var(--th-text-muted)' }}
        />
      </div>
      <h3
        className="font-medium text-sm mb-2"
        style={{ color: 'var(--th-text-primary)' }}
      >
        No projects yet
      </h3>
      <p
        className="text-xs mb-6 max-w-xs mx-auto"
        style={{ color: 'var(--th-text-muted)' }}
      >
        Create a project to start organizing your tracks and collaborating.
      </p>
      {canEdit && (
        <button
          onClick={onCreateClick}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium"
          style={{ background: 'var(--th-brand)', color: '#fff' }}
        >
          <Plus className="w-4 h-4" />
          Create project
        </button>
      )}
    </div>
  )
}
