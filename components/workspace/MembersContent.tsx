'use client'

import { useState, useTransition } from 'react'
import { UserMinus, ChevronDown, Mail, Crown, Shield, Edit2, Eye } from 'lucide-react'
import { getInitials } from '@/lib/utils'
import { inviteMember, updateMemberRole, removeMember } from '@/lib/actions/workspace'
import { toast } from '@/stores/toast'
import type { WorkspaceRole } from '@/types/database'

interface Member {
  id: string
  username: string
  display_name: string | null
  avatar_url: string | null
  role: WorkspaceRole
  joined_at: string
}

interface Invitation {
  id: string
  email: string
  role: string
  created_at: string
}

interface MembersContentProps {
  workspace: { id: string; slug: string; name: string }
  members: Member[]
  pendingInvitations: Invitation[]
  currentUserId: string
  userRole: WorkspaceRole
}

const ROLE_ICONS: Record<WorkspaceRole, React.ReactNode> = {
  owner: <Crown className="w-3.5 h-3.5" />,
  admin: <Shield className="w-3.5 h-3.5" />,
  editor: <Edit2 className="w-3.5 h-3.5" />,
  viewer: <Eye className="w-3.5 h-3.5" />,
}

const ROLE_COLORS: Record<WorkspaceRole, string> = {
  owner: '#f59e0b',
  admin: 'var(--th-brand-hover)',
  editor: '#4ade80',
  viewer: 'var(--th-text-muted)',
}

export function MembersContent({
  workspace,
  members,
  pendingInvitations,
  currentUserId,
  userRole,
}: MembersContentProps) {
  const canManage = ['owner', 'admin'].includes(userRole)

  return (
    <div className="max-w-3xl mx-auto px-6 py-8">
      <div className="mb-8">
        <h1
          className="text-2xl font-semibold tracking-tight mb-1"
          style={{ color: 'var(--th-text-primary)', letterSpacing: '-0.03em' }}
        >
          Members
        </h1>
        <p className="text-sm" style={{ color: 'var(--th-text-muted)' }}>
          {workspace.name} &mdash; {members.length} member{members.length !== 1 ? 's' : ''}
        </p>
      </div>

      {canManage && (
        <InviteForm workspaceId={workspace.id} />
      )}

      <section className="mt-8">
        <h2
          className="text-xs font-medium uppercase tracking-widest mb-3"
          style={{ color: 'var(--th-text-dim)' }}
        >
          Current members
        </h2>
        <div
          className="rounded-xl border overflow-hidden"
          style={{ borderColor: 'var(--th-border-subtle)' }}
        >
          {members.map((member, i) => (
            <MemberRow
              key={member.id}
              member={member}
              last={i === members.length - 1}
              workspaceId={workspace.id}
              currentUserId={currentUserId}
              canManage={canManage}
              isSelf={member.id === currentUserId}
            />
          ))}
        </div>
      </section>

      {pendingInvitations.length > 0 && (
        <section className="mt-8">
          <h2
            className="text-xs font-medium uppercase tracking-widest mb-3"
            style={{ color: 'var(--th-text-dim)' }}
          >
            Pending invitations ({pendingInvitations.length})
          </h2>
          <div
            className="rounded-xl border overflow-hidden"
            style={{ borderColor: 'var(--th-border-subtle)' }}
          >
            {pendingInvitations.map((inv, i) => (
              <PendingInviteRow
                key={inv.id}
                invitation={inv}
                last={i === pendingInvitations.length - 1}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

function InviteForm({ workspaceId }: { workspaceId: string }) {
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<'editor' | 'viewer'>('editor')
  const [isPending, startTransition] = useTransition()

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!email.trim()) return

    startTransition(async () => {
      const result = await inviteMember(workspaceId, email.trim(), role)
      if (result.error) {
        toast.error('Invite failed', result.error)
      } else {
        toast.success('Invitation sent', `${email} will receive an invitation.`)
        setEmail('')
      }
    })
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2
        className="text-xs font-medium uppercase tracking-widest mb-3"
        style={{ color: 'var(--th-text-dim)' }}
      >
        Invite member
      </h2>
      <div
        className="rounded-xl border p-4"
        style={{
          background: 'var(--th-bg-surface)',
          borderColor: 'var(--th-border-subtle)',
        }}
      >
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Mail
              className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4"
              style={{ color: 'var(--th-text-dim)' }}
            />
            <input
              type="email"
              placeholder="colleague@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-lg text-sm outline-none border"
              style={{
                background: 'var(--th-bg-input)',
                borderColor: 'var(--th-border-default)',
                color: 'var(--th-text-primary)',
              }}
            />
          </div>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as 'editor' | 'viewer')}
            className="px-3 py-2 rounded-lg text-sm outline-none border appearance-none pr-8"
            style={{
              background: 'var(--th-bg-input)',
              borderColor: 'var(--th-border-default)',
              color: 'var(--th-text-primary)',
            }}
          >
            <option value="editor">Editor</option>
            <option value="viewer">Viewer</option>
          </select>
          <button
            type="submit"
            disabled={isPending || !email.trim()}
            className="px-4 py-2 rounded-lg text-sm font-medium transition-opacity disabled:opacity-50"
            style={{ background: 'var(--th-brand)', color: '#fff' }}
          >
            {isPending ? 'Sending...' : 'Send invite'}
          </button>
        </div>
      </div>
    </form>
  )
}

function MemberRow({
  member,
  last,
  workspaceId,
  currentUserId,
  canManage,
  isSelf,
}: {
  member: Member
  last: boolean
  workspaceId: string
  currentUserId: string
  canManage: boolean
  isSelf: boolean
}) {
  const [isPending, startTransition] = useTransition()
  const isOwner = member.role === 'owner'
  const showControls = canManage && !isOwner && !isSelf

  function handleRoleChange(newRole: 'admin' | 'editor' | 'viewer') {
    startTransition(async () => {
      const result = await updateMemberRole(workspaceId, member.id, newRole)
      if (result.error) toast.error('Failed', result.error)
      else toast.success('Role updated')
    })
  }

  function handleRemove() {
    if (!confirm(`Remove ${member.display_name ?? member.username} from this workspace?`)) return
    startTransition(async () => {
      const result = await removeMember(workspaceId, member.id)
      if (result.error) toast.error('Failed', result.error)
      else toast.success('Member removed')
    })
  }

  return (
    <div
      className="flex items-center gap-3 px-4 py-3"
      style={{
        background: 'var(--th-bg-surface)',
        borderBottom: last ? 'none' : '1px solid var(--th-border-subtle)',
        opacity: isPending ? 0.6 : 1,
      }}
    >
      <div
        className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-semibold shrink-0"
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
      <div className="flex-1 min-w-0">
        <p
          className="text-sm font-medium truncate"
          style={{ color: 'var(--th-text-primary)' }}
        >
          {member.display_name ?? member.username}
          {isSelf && (
            <span className="ml-1 text-xs" style={{ color: 'var(--th-text-dim)' }}>
              (you)
            </span>
          )}
        </p>
        <p className="text-xs truncate" style={{ color: 'var(--th-text-dim)' }}>
          @{member.username}
        </p>
      </div>
      <div className="flex items-center gap-2">
        {showControls ? (
          <RoleDropdown currentRole={member.role} onChange={handleRoleChange} />
        ) : (
          <span
            className="flex items-center gap-1 text-xs px-2 py-1 rounded"
            style={{
              background: 'var(--th-bg-interactive)',
              color: ROLE_COLORS[member.role],
            }}
          >
            {ROLE_ICONS[member.role]}
            <span className="capitalize">{member.role}</span>
          </span>
        )}
        {showControls && (
          <button
            onClick={handleRemove}
            disabled={isPending}
            className="p-1.5 rounded-lg hover:opacity-80 transition-opacity"
            style={{ color: 'var(--th-text-dim)' }}
            title="Remove member"
          >
            <UserMinus className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  )
}

function RoleDropdown({
  currentRole,
  onChange,
}: {
  currentRole: WorkspaceRole
  onChange: (role: 'admin' | 'editor' | 'viewer') => void
}) {
  return (
    <div className="relative">
      <select
        value={currentRole}
        onChange={(e) => onChange(e.target.value as 'admin' | 'editor' | 'viewer')}
        className="appearance-none pl-2 pr-6 py-1 rounded text-xs outline-none border"
        style={{
          background: 'var(--th-bg-input)',
          borderColor: 'var(--th-border-default)',
          color: 'var(--th-text-primary)',
        }}
      >
        <option value="admin">Admin</option>
        <option value="editor">Editor</option>
        <option value="viewer">Viewer</option>
      </select>
      <ChevronDown
        className="absolute right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 pointer-events-none"
        style={{ color: 'var(--th-text-dim)' }}
      />
    </div>
  )
}

function PendingInviteRow({
  invitation,
  last,
}: {
  invitation: Invitation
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
        className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
        style={{ background: 'var(--th-bg-interactive)' }}
      >
        <Mail className="w-4 h-4" style={{ color: 'var(--th-text-dim)' }} />
      </div>
      <div className="flex-1 min-w-0">
        <p
          className="text-sm font-medium truncate"
          style={{ color: 'var(--th-text-primary)' }}
        >
          {invitation.email}
        </p>
        <p className="text-xs" style={{ color: 'var(--th-text-dim)' }}>
          Invited as {invitation.role}
        </p>
      </div>
      <span
        className="text-xs px-2 py-0.5 rounded"
        style={{
          background: 'rgba(245, 158, 11, 0.1)',
          color: '#f59e0b',
        }}
      >
        Pending
      </span>
    </div>
  )
}
