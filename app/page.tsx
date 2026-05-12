import Link from 'next/link'
import { ArrowRight, Music2, GitBranch, Shield, Users } from 'lucide-react'
import { PublicNav } from '@/components/public/PublicNav'
import { PublicFooter } from '@/components/public/PublicFooter'

export default function LandingPage() {
  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ background: 'var(--th-bg-deep)' }}
    >
      <PublicNav />

      {/* Hero */}
      <main className="flex-1">
        <section className="max-w-6xl mx-auto px-6 pt-28 pb-24 text-center">
          <div
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium mb-8 border"
            style={{
              background: 'var(--th-brand-subtle)',
              borderColor: 'rgba(124, 106, 247, 0.25)',
              color: 'var(--th-brand-hover)',
            }}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-current" />
            Version-controlled music collaboration
          </div>

          <h1
            className="text-5xl sm:text-6xl font-medium tracking-tight leading-tight mb-6"
            style={{
              color: 'var(--th-text-primary)',
              letterSpacing: '-0.04em',
            }}
          >
            GitHub for
            <br />
            <span style={{ color: 'var(--th-brand)' }}>music production</span>
          </h1>

          <p
            className="text-lg max-w-xl mx-auto mb-10 leading-relaxed"
            style={{ color: 'var(--th-text-secondary)' }}
          >
            Upload, version, and review music files with your team. Immutable
            history, secure storage, timestamp comments, and role-based access
            — built for the modern production workflow.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg font-medium text-sm transition-all hover:opacity-90"
              style={{ background: 'var(--th-brand)', color: '#fff' }}
            >
              Try Demo
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/signup"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg font-medium text-sm transition-all border"
              style={{
                borderColor: 'var(--th-border-default)',
                color: 'var(--th-text-secondary)',
                background: 'rgba(255,255,255,0.02)',
              }}
            >
              Sign up free
            </Link>
          </div>
        </section>

        {/* Feature grid */}
        <section className="max-w-6xl mx-auto px-6 pb-24">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="rounded-xl p-5 border transition-all hover:border-opacity-100"
                style={{
                  background: 'var(--th-bg-surface)',
                  borderColor: 'var(--th-border-subtle)',
                }}
              >
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center mb-4"
                  style={{ background: 'var(--th-brand-subtle)' }}
                >
                  <feature.icon
                    className="w-5 h-5"
                    style={{ color: 'var(--th-brand)' }}
                  />
                </div>
                <h3
                  className="font-medium text-sm mb-2"
                  style={{ color: 'var(--th-text-primary)' }}
                >
                  {feature.title}
                </h3>
                <p
                  className="text-sm leading-relaxed"
                  style={{ color: 'var(--th-text-muted)' }}
                >
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* CTA strip */}
        <section
          className="border-t border-b"
          style={{ borderColor: 'var(--th-border-subtle)' }}
        >
          <div className="max-w-6xl mx-auto px-6 py-16 text-center">
            <h2
              className="text-3xl font-medium tracking-tight mb-4"
              style={{
                color: 'var(--th-text-primary)',
                letterSpacing: '-0.03em',
              }}
            >
              Ready to start collaborating?
            </h2>
            <p
              className="mb-8 text-sm"
              style={{ color: 'var(--th-text-muted)' }}
            >
              Join producers, engineers, and musicians building the future of
              music collaboration.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg font-medium text-sm"
                style={{ background: 'var(--th-brand)', color: '#fff' }}
              >
                Try Demo
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg font-medium text-sm border"
                style={{
                  borderColor: 'var(--th-border-default)',
                  color: 'var(--th-text-secondary)',
                  background: 'rgba(255,255,255,0.02)',
                }}
              >
                Create account
              </Link>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  )
}

const features = [
  {
    icon: GitBranch,
    title: 'Version History',
    description:
      'Every upload creates an immutable version. Browse, compare, and restore any point in your track history.',
  },
  {
    icon: Shield,
    title: 'Secure Storage',
    description:
      'Private buckets with signed URL access. Your music files are never publicly accessible.',
  },
  {
    icon: Users,
    title: 'Role-based Access',
    description:
      'Invite collaborators as owners, editors, reviewers, or viewers. Full control over who sees what.',
  },
  {
    icon: Music2,
    title: 'Waveform Review',
    description:
      'Stream previews with waveform visualization. Leave timestamp comments at exact moments.',
  },
]
