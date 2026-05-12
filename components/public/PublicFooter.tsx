import Link from 'next/link'
import { Music2 } from 'lucide-react'

export function PublicFooter() {
  return (
    <footer className="border-t py-10" style={{ borderColor: 'var(--th-border-subtle)' }}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-center gap-2" style={{ color: 'var(--th-text-muted)' }}>
            <Music2 className="w-4 h-4" />
            <span className="text-xs font-medium">TrackHub</span>
          </div>
          <nav className="flex flex-wrap gap-x-6 gap-y-2">
            {[
              { href: '/features', label: 'Features' },
              { href: '/pricing', label: 'Pricing' },
              { href: '/about', label: 'About' },
              { href: '/login', label: 'Sign in' },
              { href: '/signup', label: 'Get started' },
            ].map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className="text-xs hover:opacity-80 transition-opacity"
                style={{ color: 'var(--th-text-dim)' }}
              >
                {label}
              </Link>
            ))}
          </nav>
          <p className="text-xs" style={{ color: 'var(--th-text-dim)' }}>
            © 2026 TrackHub
          </p>
        </div>
      </div>
    </footer>
  )
}
