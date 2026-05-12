import Link from 'next/link'
import { Music2 } from 'lucide-react'

export function PublicNav() {
  return (
    <header
      className="border-b sticky top-0 z-50 backdrop-blur-sm"
      style={{
        borderColor: 'var(--th-border-subtle)',
        background: 'rgba(10, 10, 11, 0.85)',
      }}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2">
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center"
              style={{ background: 'var(--th-brand)' }}
            >
              <Music2 className="w-4 h-4 text-white" />
            </div>
            <span
              className="font-semibold text-sm tracking-tight"
              style={{ color: 'var(--th-text-primary)' }}
            >
              TrackHub
            </span>
          </Link>
          <nav className="hidden sm:flex items-center gap-5">
            {[
              { href: '/features', label: 'Features' },
              { href: '/pricing', label: 'Pricing' },
              { href: '/about', label: 'About' },
            ].map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className="text-sm transition-colors hover:opacity-80"
                style={{ color: 'var(--th-text-secondary)' }}
              >
                {label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-3 sm:gap-4">
          <Link
            href="/login"
            className="hidden sm:block text-sm transition-colors hover:opacity-80"
            style={{ color: 'var(--th-text-secondary)' }}
          >
            Sign in
          </Link>
          <Link
            href="/dashboard"
            className="text-sm px-4 py-1.5 rounded-md font-medium transition-all border"
            style={{
              borderColor: 'var(--th-border-default)',
              color: 'var(--th-text-secondary)',
              background: 'transparent',
            }}
          >
            Try Demo
          </Link>
          <Link
            href="/signup"
            className="text-sm px-4 py-1.5 rounded-md font-medium transition-all"
            style={{ background: 'var(--th-brand)', color: '#fff' }}
          >
            Sign up
          </Link>
        </div>
      </div>
    </header>
  )
}
