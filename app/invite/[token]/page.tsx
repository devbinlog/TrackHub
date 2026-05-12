import type { Metadata } from 'next'
import { Music2 } from 'lucide-react'
import { getInvitationByToken } from '@/lib/actions/invite'
import { AcceptInviteContent } from '@/components/invite/AcceptInviteContent'

interface PageProps {
  params: Promise<{ token: string }>
}

export const metadata: Metadata = { title: 'Invitation - TrackHub' }

export default async function InvitePage({ params }: PageProps) {
  const { token } = await params
  const result = await getInvitationByToken(token)

  if (result.error || !result.data) {
    return (
      <div
        className="min-h-screen flex items-center justify-center px-4"
        style={{ background: 'var(--th-bg-deep)' }}
      >
        <div className="w-full max-w-sm text-center">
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
            className="rounded-2xl border p-8"
            style={{
              background: 'var(--th-bg-panel)',
              borderColor: 'var(--th-border-subtle)',
            }}
          >
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-4"
              style={{ background: 'var(--th-bg-interactive)' }}
            >
              <Music2 className="w-6 h-6" style={{ color: 'var(--th-text-dim)' }} />
            </div>
            <h1
              className="text-lg font-semibold mb-2"
              style={{ color: 'var(--th-text-primary)' }}
            >
              Invitation not found
            </h1>
            <p className="text-sm" style={{ color: 'var(--th-text-muted)' }}>
              {result.error ?? 'This invitation link is invalid, expired, or has already been used.'}
            </p>
          </div>
        </div>
      </div>
    )
  }

  return <AcceptInviteContent token={token} invitation={result.data} />
}
