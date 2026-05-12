'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Eye, EyeOff, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

export function SignupForm() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setMessage(null)

    if (password.length < 8) {
      setError('Password must be at least 8 characters.')
      setLoading(false)
      return
    }

    if (!/^[a-z0-9_-]{3,32}$/.test(username)) {
      setError(
        'Username must be 3-32 characters: lowercase letters, numbers, hyphens, underscores only.'
      )
      setLoading(false)
      return
    }

    const supabase = createClient()
    const { error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { username },
      },
    })

    if (authError) {
      setError(authError.message)
      setLoading(false)
      return
    }

    setMessage(
      'Check your email for a confirmation link to activate your account.'
    )
    setLoading(false)
  }

  if (message) {
    return (
      <div
        className="rounded-lg px-4 py-5 text-center border"
        style={{
          background: 'rgba(39, 197, 90, 0.08)',
          borderColor: 'rgba(39, 197, 90, 0.25)',
        }}
      >
        <p
          className="text-sm font-medium mb-1"
          style={{ color: 'var(--th-green)' }}
        >
          Check your email
        </p>
        <p className="text-xs" style={{ color: 'var(--th-text-muted)' }}>
          {message}
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="email"
          className="text-xs font-medium"
          style={{ color: 'var(--th-text-secondary)' }}
        >
          Email
        </label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          required
          className={cn(
            'w-full px-3 py-2.5 rounded-lg text-sm outline-none transition-all border',
            'focus:ring-1 focus:ring-[var(--th-brand)]'
          )}
          style={{
            background: 'var(--th-bg-interactive)',
            borderColor: 'var(--th-border-default)',
            color: 'var(--th-text-primary)',
          }}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="username"
          className="text-xs font-medium"
          style={{ color: 'var(--th-text-secondary)' }}
        >
          Username
        </label>
        <input
          id="username"
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value.toLowerCase())}
          placeholder="your-username"
          required
          className={cn(
            'w-full px-3 py-2.5 rounded-lg text-sm outline-none transition-all border',
            'focus:ring-1 focus:ring-[var(--th-brand)]'
          )}
          style={{
            background: 'var(--th-bg-interactive)',
            borderColor: 'var(--th-border-default)',
            color: 'var(--th-text-primary)',
          }}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="password"
          className="text-xs font-medium"
          style={{ color: 'var(--th-text-secondary)' }}
        >
          Password
        </label>
        <div className="relative">
          <input
            id="password"
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 8 characters"
            required
            className={cn(
              'w-full px-3 py-2.5 pr-10 rounded-lg text-sm outline-none transition-all border',
              'focus:ring-1 focus:ring-[var(--th-brand)]'
            )}
            style={{
              background: 'var(--th-bg-interactive)',
              borderColor: 'var(--th-border-default)',
              color: 'var(--th-text-primary)',
            }}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 hover:opacity-70 transition-opacity"
            style={{ color: 'var(--th-text-muted)' }}
          >
            {showPassword ? (
              <EyeOff className="w-4 h-4" />
            ) : (
              <Eye className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {error && (
        <p
          className="text-xs rounded-lg px-3 py-2 border"
          style={{
            color: 'var(--th-red)',
            background: 'rgba(242, 75, 75, 0.08)',
            borderColor: 'rgba(242, 75, 75, 0.20)',
          }}
        >
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full py-2.5 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
        style={{ background: 'var(--th-brand)', color: '#fff' }}
      >
        {loading && <Loader2 className="w-4 h-4 animate-spin" />}
        Create account
      </button>

      <p className="text-xs text-center" style={{ color: 'var(--th-text-dim)' }}>
        By signing up, you agree to our terms and privacy policy.
      </p>
    </form>
  )
}
