import Link from 'next/link'
import { Music2 } from 'lucide-react'

export default function NotFound() {
  return (
    <div
      className="min-h-screen flex items-center justify-center px-6"
      style={{ background: 'var(--th-bg-deep)' }}
    >
      <div className="text-center max-w-md">
        <div className="flex items-center justify-center gap-2 mb-10">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: 'var(--th-brand)' }}
          >
            <Music2 className="w-4 h-4 text-white" />
          </div>
          <span
            className="font-semibold tracking-tight"
            style={{ color: 'var(--th-text-primary)' }}
          >
            TrackHub
          </span>
        </div>
        <p
          className="text-7xl font-bold mb-4 tracking-tight"
          style={{ color: 'var(--th-brand)', letterSpacing: '-0.06em' }}
        >
          404
        </p>
        <h1
          className="text-xl font-semibold mb-3"
          style={{ color: 'var(--th-text-primary)' }}
        >
          Page not found
        </h1>
        <p className="text-sm mb-8" style={{ color: 'var(--th-text-muted)' }}>
          This track doesn&apos;t exist, or you don&apos;t have permission to access it.
        </p>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-opacity hover:opacity-90"
          style={{ background: 'var(--th-brand)', color: '#fff' }}
        >
          Back to dashboard
        </Link>
      </div>
    </div>
  )
}
