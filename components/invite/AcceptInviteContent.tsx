'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Music2, CheckCircle2, XCircle, Crown, Shield, Edit2, Eye } from 'lucide-react'
import { acceptInvitation, declineInvitation } from '@/lib/actions/invite'
import { toast } from '@/stores/toast'
import { getInitials } from '@/lib/utils'
import type { InvitationDetails } from '@/lib/actions/invite'

interface AcceptInviteContentProps {
  token: string
  invitation: InvitationDetails
}

const ROLE_META: Record<string, { icon: React.ReactNode; label: string; description: string }> = {
  owner: {
    icon: <Crown className="w-4 h-4" style={{ color: '#f59e0b' }} />,
    label: 'Owner',
    description: 'Full control over the workspace and all projects.',
  },
  admin: {
    icon: <Shield className="w-4 h-4" style={{ color: 'var(--th-brand-hover)' }} />,
    label: 'Admin',
    description: 'Manage members, projects, and workspace settings.',
  },
  editor: {
    icon: <Edit2 className="w-4 h-4" style={{ color: '#4ade80' }} />,
    label: 'Editor',
    description: 'Upload files, create tracks, and leave feedback.',
  },
  viewer: {
    icon: <Eye className="w-4 h-4" style={{ color: 'var(--th-text-muted)' }} />,
    label: 'Viewer',
    description: 'View and stream tracks. Cannot upload or edit.',
  },
}

export function AcceptInviteContent({ token, invitation }: AcceptInviteContentProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [declined, setDeclined] = useState(false)
  const role = ROLE_META[invitation.role] ?? ROLE_META.viewer

  function handleAccept() {
    startTransition(async () => {
      const result = await acceptInvitation(token)
      if (result.error) {
        toast.error('Could not accept invitation', result.error)
      } else {
        toast.success('Welcome!', `You joined ${invitation.workspace.name}.`)
        router.push(`/workspaces/${result.data!.workspaceSlug}`)
      }
    })
  }

  function handleDecline() {
    startTransition(async () => {
      const result = await declineInvitation(token)
      if (result.error) {
        toast.error('Error', result.error)
      } else {
        setDeclined(true)
      }
    })
  }

  if (declined) {
    return (
      <InviteShell>
        <div className="text-center py-8">
          <XCircle className="w-12 h-12 mx-auto mb-4" style={{ color: 'var(--th-text-dim)' }} />
          <h2
            className="text-lg font-semibold mb-2"
            style={{ color: 'var(--th-text-primary)' }}
          >
            Invitation declined
          </h2>
          <p className="text-sm" style={{ color: 'var(--th-text-muted)' }}>
            You&apos;ve declined the invitation to {invitation.workspace.name}.
          </p>
        </div>
      </InviteShell>
    )
  }

  return (
    <InviteShell>
      {/* Workspace */}
      <div className="text-center mb-8">
        <div
          className="w-16 h-16 rounded-2xl flex items-center justify-center text-xl font-bold mx-auto mb-4"
          style={{
            background: 'var(--th-brand-subtle)',
            color: 'var(--th-brand)',
          }}
        >
          {invitation.workspace.avatar_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={invitation.workspace.avatar_url}
              alt={invitation.workspace.name}
              className="w-full h-full rounded-2xl object-cover"
            />
          ) : (
            getInitials(invitation.workspace.name, 'W')
          )}
        </div>
        <p className="text-sm mb-1" style={{ color: 'var(--th-text-muted)' }}>
          {invitation.inviter
            ? `${invitation.inviter.display_name ?? invitation.inviter.username} invited you to`
            : 'You were invited to'}
        </p>
        <h1
          className="text-2xl font-semibold tracking-tight"
          style={{ color: 'var(--th-text-primary)', letterSpacing: '-0.03em' }}
        >
          {invitation.workspace.name}
        </h1>
      </div>

      {/* Role card */}
      <div
        className="rounded-xl border p-4 mb-6"
        style={{
          background: 'var(--th-bg-surface)',
          borderColor: 'var(--th-border-subtle)',
        }}
      >
        <div className="flex items-start gap-3">
          <div className="mt-0.5">{role.icon}</div>
          <div>
            <p
              className="text-sm font-medium"
              style={{ color: 'var(--th-text-primary)' }}
            >
              {role.label}
            </p>
            <p className="text-xs mt-0.5" style={{ color: 'var(--th-text-muted)' }}>
              {role.description}
            </p>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col gap-2">
        <button
          onClick={handleAccept}
          disabled={isPending}
          className="flex items-center justify-center gap-2 w-full py-3 rounded-xl text-sm font-medium transition-opacity disabled:opacity-50"
          style={{ background: 'var(--th-brand)', color: '#fff' }}
        >
          <CheckCircle2 className="w-4 h-4" />
          {isPending ? 'Joining...' : 'Accept invitation'}
        </button>
        <button
          onClick={handleDecline}
          disabled={isPending}
          className="w-full py-3 rounded-xl text-sm transition-opacity disabled:opacity-50 hover:opacity-80"
          style={{ color: 'var(--th-text-muted)' }}
        >
          Decline
        </button>
      </div>
    </InviteShell>
  )
}

function InviteShell({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="min-h-screen flex items-center justify-center px-4"
      style={{ background: 'var(--th-bg-deep)' }}
    >
      <div className="w-full max-w-sm">
        <div className="flex items-center justify-center gap-2 mb-8">
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center"
            style={{ background: 'var(--th-brand)' }}
          >
            <Music2 className="w-5 h-5 text-white" />
          </div>
          <span
            className="font-semibold tracking-tight"
            style={{ color: 'var(--th-text-primary)' }}
          >
            TrackHub
          </span>
        </div>
        <div
          className="rounded-2xl border p-6"
          style={{
            background: 'var(--th-bg-panel)',
            borderColor: 'var(--th-border-subtle)',
          }}
        >
          {children}
        </div>
      </div>
    </div>
  )
}
