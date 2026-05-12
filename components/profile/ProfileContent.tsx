'use client'

import { useState, useTransition } from 'react'
import { User, Link as LinkIcon } from 'lucide-react'
import { getInitials } from '@/lib/utils'
import { toast } from '@/stores/toast'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

interface ProfileUser {
  id: string
  username: string
  display_name: string | null
  avatar_url: string | null
  bio: string | null
  website: string | null
  created_at: string
}

export function ProfileContent({ user }: { user: ProfileUser | null }) {
  const router = useRouter()
  const [displayName, setDisplayName] = useState(user?.display_name ?? '')
  const [bio, setBio] = useState(user?.bio ?? '')
  const [website, setWebsite] = useState(user?.website ?? '')
  const [isPending, startTransition] = useTransition()

  if (!user) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-8">
        <p style={{ color: 'var(--th-text-muted)' }}>Not signed in.</p>
      </div>
    )
  }

  function handleSave(e: React.FormEvent) {
    e.preventDefault()
    startTransition(async () => {
      const supabase = createClient()
      const { error } = await (supabase as any)
        .from('users')
        .update({
          display_name: displayName.trim() || null,
          bio: bio.trim() || null,
          website: website.trim() || null,
        })
        .eq('id', user!.id)

      if (error) {
        toast.error('Save failed', 'Could not update profile.')
      } else {
        toast.success('Profile updated')
        router.refresh()
      }
    })
  }

  return (
    <div className="max-w-2xl mx-auto px-6 py-8">
      <div className="flex items-center gap-3 mb-8">
        <div
          className="w-9 h-9 rounded-lg flex items-center justify-center"
          style={{ background: 'var(--th-brand-subtle)' }}
        >
          <User className="w-5 h-5" style={{ color: 'var(--th-brand)' }} />
        </div>
        <h1
          className="text-xl font-semibold tracking-tight"
          style={{ color: 'var(--th-text-primary)', letterSpacing: '-0.03em' }}
        >
          Profile
        </h1>
      </div>

      <div className="flex items-center gap-5 mb-8">
        <div
          className="w-16 h-16 rounded-2xl flex items-center justify-center text-xl font-bold shrink-0"
          style={{ background: 'var(--th-brand-dim)', color: 'var(--th-brand-hover)' }}
        >
          {user.avatar_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={user.avatar_url}
              alt={user.username}
              className="w-full h-full rounded-2xl object-cover"
            />
          ) : (
            getInitials(user.display_name ?? user.username)
          )}
        </div>
        <div>
          <p
            className="font-semibold"
            style={{ color: 'var(--th-text-primary)' }}
          >
            {user.display_name ?? user.username}
          </p>
          <p className="text-sm" style={{ color: 'var(--th-text-dim)' }}>
            @{user.username}
          </p>
        </div>
      </div>

      <form onSubmit={handleSave}>
        <section
          className="rounded-xl border p-6 space-y-4"
          style={{
            background: 'var(--th-bg-surface)',
            borderColor: 'var(--th-border-subtle)',
          }}
        >
          <div>
            <label
              className="block text-xs font-medium mb-1.5"
              style={{ color: 'var(--th-text-secondary)' }}
            >
              Display name
            </label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              maxLength={64}
              placeholder={user.username}
              className="w-full px-3 py-2 rounded-lg text-sm outline-none border"
              style={{
                background: 'var(--th-bg-input)',
                borderColor: 'var(--th-border-default)',
                color: 'var(--th-text-primary)',
              }}
            />
          </div>
          <div>
            <label
              className="block text-xs font-medium mb-1.5"
              style={{ color: 'var(--th-text-secondary)' }}
            >
              Bio
            </label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={3}
              maxLength={280}
              placeholder="Tell collaborators about yourself..."
              className="w-full px-3 py-2 rounded-lg text-sm outline-none border resize-none"
              style={{
                background: 'var(--th-bg-input)',
                borderColor: 'var(--th-border-default)',
                color: 'var(--th-text-primary)',
              }}
            />
          </div>
          <div>
            <label
              className="block text-xs font-medium mb-1.5"
              style={{ color: 'var(--th-text-secondary)' }}
            >
              Website
            </label>
            <div className="relative">
              <LinkIcon
                className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4"
                style={{ color: 'var(--th-text-dim)' }}
              />
              <input
                type="url"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="https://yourdomain.com"
                className="w-full pl-9 pr-3 py-2 rounded-lg text-sm outline-none border"
                style={{
                  background: 'var(--th-bg-input)',
                  borderColor: 'var(--th-border-default)',
                  color: 'var(--th-text-primary)',
                }}
              />
            </div>
          </div>
          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={isPending}
              className="px-5 py-2 rounded-lg text-sm font-medium transition-opacity disabled:opacity-50"
              style={{ background: 'var(--th-brand)', color: '#fff' }}
            >
              {isPending ? 'Saving...' : 'Save profile'}
            </button>
          </div>
        </section>
      </form>
    </div>
  )
}
