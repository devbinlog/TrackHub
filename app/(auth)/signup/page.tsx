import type { Metadata } from 'next'
import { SignupForm } from '@/components/auth/SignupForm'
import Link from 'next/link'
import { Music2 } from 'lucide-react'

export const metadata: Metadata = {
  title: 'Create account',
}

export default function SignupPage() {
  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-4"
      style={{ background: 'var(--th-bg-deep)' }}
    >
      <div className="w-full max-w-sm">
        <div className="flex items-center justify-center gap-2 mb-8">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: 'var(--th-brand)' }}
          >
            <Music2 className="w-4 h-4 text-white" />
          </div>
          <span
            className="font-semibold text-base"
            style={{ color: 'var(--th-text-primary)' }}
          >
            TrackHub
          </span>
        </div>

        <div
          className="rounded-xl p-8 border"
          style={{
            background: 'var(--th-bg-surface)',
            borderColor: 'var(--th-border-subtle)',
          }}
        >
          <h1
            className="text-xl font-semibold mb-1 tracking-tight"
            style={{ color: 'var(--th-text-primary)' }}
          >
            Create your account
          </h1>
          <p
            className="text-sm mb-6"
            style={{ color: 'var(--th-text-muted)' }}
          >
            Start collaborating on music production
          </p>
          <SignupForm />
        </div>

        <p
          className="text-center text-sm mt-4"
          style={{ color: 'var(--th-text-muted)' }}
        >
          Already have an account?{' '}
          <Link
            href="/login"
            style={{ color: 'var(--th-brand)' }}
            className="hover:opacity-80 transition-opacity"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
