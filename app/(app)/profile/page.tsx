import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import { IS_PREVIEW, PREVIEW_USER } from '@/lib/preview-data'
import { ProfileContent } from '@/components/profile/ProfileContent'

export const metadata: Metadata = { title: 'Profile' }

export default async function ProfilePage() {
  if (IS_PREVIEW) {
    return <ProfileContent user={PREVIEW_USER} />
  }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return <ProfileContent user={null} />
  }

  const { data: profile } = await supabase
    .from('users')
    .select('id, username, display_name, avatar_url, bio, website, created_at')
    .eq('id', user.id)
    .single()

  type ProfileRow = {
    id: string
    username: string
    display_name: string | null
    avatar_url: string | null
    bio: string | null
    website: string | null
    created_at: string
  }

  return <ProfileContent user={(profile as ProfileRow | null)} />
}
