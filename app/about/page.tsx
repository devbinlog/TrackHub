import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, ExternalLink } from 'lucide-react'
import { PublicNav } from '@/components/public/PublicNav'
import { PublicFooter } from '@/components/public/PublicFooter'

export const metadata: Metadata = {
  title: 'About — TrackHub',
  description: 'The story behind TrackHub and why we built it.',
}

const values = [
  {
    title: 'Immutability first',
    description:
      'Every upload is permanent. We never overwrite history. If something was recorded, it stays recorded — because creative decisions deserve an audit trail.',
  },
  {
    title: 'Audio as a first-class citizen',
    description:
      'We built around the actual workflow of music production: listening, reacting, iterating. Waveforms and timestamps are core UI, not add-ons.',
  },
  {
    title: 'Zero trust storage',
    description:
      'Your files are private by default. Signed URLs, row-level security, and server-side checksums mean your music never leaks through a misconfigured bucket.',
  },
  {
    title: 'Simple over clever',
    description:
      'TrackHub does one thing: version-controlled music collaboration. We resist scope creep. A focused tool used every day beats a bloated one used occasionally.',
  },
]

const stack = [
  { name: 'Next.js 16', description: 'App Router, Server Actions, streaming' },
  { name: 'Supabase', description: 'Postgres, Auth, Storage, Realtime' },
  { name: 'Tailwind CSS v4', description: 'Utility-first styling' },
  { name: 'wavesurfer.js', description: 'Waveform rendering' },
  { name: 'Zustand', description: 'Client state management' },
  { name: 'TanStack Query', description: 'Server state & caching' },
]

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--th-bg-deep)' }}>
      <PublicNav />

      <main className="flex-1">
        {/* Hero */}
        <section className="max-w-3xl mx-auto px-4 sm:px-6 pt-20 pb-16">
          <h1
            className="text-4xl sm:text-5xl font-medium tracking-tight mb-6"
            style={{ color: 'var(--th-text-primary)', letterSpacing: '-0.04em' }}
          >
            Built by a producer,
            <br />
            <span style={{ color: 'var(--th-brand)' }}>for producers</span>
          </h1>
          <p className="text-base leading-relaxed mb-6" style={{ color: 'var(--th-text-secondary)' }}>
            TrackHub started as a frustration. After years of sending stems over Dropbox links,
            losing track of which mix was the latest, and getting comments like &ldquo;the one from last Tuesday,&rdquo;
            we decided to build the tool we always wished existed.
          </p>
          <p className="text-base leading-relaxed" style={{ color: 'var(--th-text-secondary)' }}>
            Software engineering has Git. Design has Figma versioning. Music production had shared folders
            and hope. TrackHub changes that — bringing proper version control and structured collaboration
            to the production workflow.
          </p>
        </section>

        {/* Values */}
        <section
          className="border-t border-b"
          style={{ borderColor: 'var(--th-border-subtle)' }}
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
            <h2
              className="text-xs font-medium uppercase tracking-widest mb-8"
              style={{ color: 'var(--th-text-dim)' }}
            >
              What we believe
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {values.map((v) => (
                <div key={v.title}>
                  <h3 className="font-medium text-sm mb-2" style={{ color: 'var(--th-text-primary)' }}>
                    {v.title}
                  </h3>
                  <p className="text-sm leading-relaxed" style={{ color: 'var(--th-text-muted)' }}>
                    {v.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Stack */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
          <h2
            className="text-xs font-medium uppercase tracking-widest mb-8"
            style={{ color: 'var(--th-text-dim)' }}
          >
            Built with
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {stack.map((s) => (
              <div
                key={s.name}
                className="rounded-xl p-4 border"
                style={{ background: 'var(--th-bg-surface)', borderColor: 'var(--th-border-subtle)' }}
              >
                <p className="text-sm font-medium mb-1" style={{ color: 'var(--th-text-primary)' }}>
                  {s.name}
                </p>
                <p className="text-[11px] leading-relaxed" style={{ color: 'var(--th-text-dim)' }}>
                  {s.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Contact / CTA */}
        <section
          id="contact"
          className="border-t"
          style={{ borderColor: 'var(--th-border-subtle)' }}
        >
          <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center">
            <h2
              className="text-3xl font-medium tracking-tight mb-4"
              style={{ color: 'var(--th-text-primary)', letterSpacing: '-0.03em' }}
            >
              Get in touch
            </h2>
            <p className="text-sm mb-8" style={{ color: 'var(--th-text-muted)' }}>
              Questions, feature requests, or enterprise inquiries? We&apos;d love to hear from you.
            </p>
            <div className="flex items-center justify-center gap-4 flex-wrap">
              <a
                href="mailto:devbinlog8@gmail.com"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium"
                style={{ background: 'var(--th-brand)', color: '#fff' }}
              >
                Send a message
                <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm border transition-all hover:opacity-80"
                style={{ borderColor: 'var(--th-border-default)', color: 'var(--th-text-secondary)', background: 'transparent' }}
              >
                <ExternalLink className="w-4 h-4" />
                GitHub
              </a>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  )
}
