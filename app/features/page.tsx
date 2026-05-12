import type { Metadata } from 'next'
import { GitBranch, Shield, Users, Music2, Clock, MessageSquare, Layers, Zap } from 'lucide-react'
import { PublicNav } from '@/components/public/PublicNav'
import { PublicFooter } from '@/components/public/PublicFooter'

export const metadata: Metadata = {
  title: 'Features — TrackHub',
  description: 'Version control, secure storage, waveform review, and real-time collaboration for music production.',
}

const features = [
  {
    icon: GitBranch,
    title: 'Version Control',
    description:
      'Every file upload creates an immutable version with a sequential number. Browse the full history, compare versions side-by-side, and always know what changed and when.',
    details: [
      'Automatic version numbering',
      'Custom labels and release notes',
      'SHA-256 checksums for integrity',
      'Non-destructive — old versions are never deleted',
    ],
  },
  {
    icon: Music2,
    title: 'Waveform Review',
    description:
      'Stream audio directly in the browser with a precise waveform visualizer. Jump to any timestamp and leave feedback exactly where it matters.',
    details: [
      'Interactive waveform scrubbing',
      'Timestamp-anchored comments',
      'Supports WAV, AIFF, MP3, FLAC, OGG, M4A',
      'Pre-computed peaks for instant rendering',
    ],
  },
  {
    icon: MessageSquare,
    title: 'Real-time Comments',
    description:
      'Discuss revisions with your collaborators in real time. Comments appear instantly for everyone viewing the same version — no refresh needed.',
    details: [
      'Live updates via Supabase Realtime',
      'Timestamp-linked feedback',
      'Resolve and unresolve threads',
      'Soft-delete with full audit trail',
    ],
  },
  {
    icon: Shield,
    title: 'Secure Storage',
    description:
      'Files are stored in private Supabase buckets. Every playback request generates a short-lived signed URL — your audio is never publicly accessible.',
    details: [
      'Private storage buckets',
      '15-minute expiring signed URLs',
      'Row-level security on all data',
      'Server-side checksum verification',
    ],
  },
  {
    icon: Users,
    title: 'Role-based Access',
    description:
      'Define exactly who can upload, comment, or manage your workspace. Invite collaborators with fine-grained roles at both workspace and project level.',
    details: [
      'Owner, Admin, Editor, Reviewer, Viewer roles',
      'Per-workspace and per-project access',
      'Token-based invitation links',
      'Revoke access at any time',
    ],
  },
  {
    icon: Layers,
    title: 'Projects & Tracks',
    description:
      'Organize your music into workspaces → projects → tracks. Each track maintains its own independent version history.',
    details: [
      'Unlimited tracks per project',
      'Custom track colors and types',
      'BPM, key, and genre metadata',
      'Drag-to-reorder track positions',
    ],
  },
  {
    icon: Clock,
    title: 'Activity Feed',
    description:
      'A live log of everything that happens in your workspace — uploads, comments, new members, and settings changes.',
    details: [
      'Per-workspace activity timeline',
      'Actor attribution on every event',
      'Metadata-rich action records',
      'Built on Postgres with full query access',
    ],
  },
  {
    icon: Zap,
    title: 'Fast by Default',
    description:
      'Built on Next.js 16, Supabase, and Tailwind. Server-rendered pages, streaming data, and optimistic UI updates for a snappy experience.',
    details: [
      'Next.js App Router + Server Actions',
      'Supabase Postgres + Realtime',
      'Pre-computed waveform peaks',
      'Optimistic UI for comments',
    ],
  },
]

export default function FeaturesPage() {
  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--th-bg-deep)' }}>
      <PublicNav />

      <main className="flex-1">
        {/* Hero */}
        <section className="max-w-4xl mx-auto px-4 sm:px-6 pt-20 pb-16 text-center">
          <h1
            className="text-4xl sm:text-5xl font-medium tracking-tight mb-5"
            style={{ color: 'var(--th-text-primary)', letterSpacing: '-0.04em' }}
          >
            Everything you need for
            <br />
            <span style={{ color: 'var(--th-brand)' }}>professional music collaboration</span>
          </h1>
          <p className="text-base max-w-2xl mx-auto leading-relaxed" style={{ color: 'var(--th-text-secondary)' }}>
            TrackHub is purpose-built for music producers and engineers who need more than a shared drive.
            Every feature is designed around the real workflow of modern music production.
          </p>
        </section>

        {/* Feature grid */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-24">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="rounded-2xl p-5 border flex flex-col"
                style={{ background: 'var(--th-bg-surface)', borderColor: 'var(--th-border-subtle)' }}
              >
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center mb-4 shrink-0"
                  style={{ background: 'var(--th-brand-subtle)' }}
                >
                  <feature.icon className="w-5 h-5" style={{ color: 'var(--th-brand)' }} />
                </div>
                <h3 className="font-medium text-sm mb-2" style={{ color: 'var(--th-text-primary)' }}>
                  {feature.title}
                </h3>
                <p className="text-xs leading-relaxed mb-4" style={{ color: 'var(--th-text-muted)' }}>
                  {feature.description}
                </p>
                <ul className="mt-auto flex flex-col gap-1.5">
                  {feature.details.map((d) => (
                    <li key={d} className="flex items-start gap-2 text-[11px]" style={{ color: 'var(--th-text-dim)' }}>
                      <span className="mt-1 shrink-0 w-1 h-1 rounded-full" style={{ background: 'var(--th-brand)' }} />
                      {d}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  )
}
