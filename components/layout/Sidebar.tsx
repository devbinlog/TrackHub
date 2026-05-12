'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  Music2,
  LayoutDashboard,
  Plus,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Settings,
  Users,
} from 'lucide-react'
import { cn, getInitials } from '@/lib/utils'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import type { UserProfile, WorkspaceWithRole } from '@/types'

interface SidebarProps {
  user: UserProfile | null
  workspaces: WorkspaceWithRole[]
  collapsed: boolean
  onToggle: () => void
  mobileOpen: boolean
  onMobileClose: () => void
}

export function Sidebar({ user, workspaces, collapsed, onToggle, mobileOpen, onMobileClose }: SidebarProps) {
  const pathname = usePathname()
  const router = useRouter()

  async function handleSignOut() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
  }

  return (
    <aside
      className={cn(
        'flex flex-col border-r shrink-0 relative z-40',
        'transition-all duration-200',
        // Mobile: fixed drawer, slides in/out
        'fixed inset-y-0 left-0 md:relative',
        mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0',
        // Width: mobile always full-ish, desktop collapse-able
        'w-72 md:w-auto',
        collapsed ? 'md:w-14' : 'md:w-60'
      )}
      style={{
        background: 'var(--th-bg-panel)',
        borderColor: 'var(--th-border-subtle)',
      }}
    >
      {/* Logo */}
      <div
        className="h-14 flex items-center border-b px-3 shrink-0"
        style={{ borderColor: 'var(--th-border-subtle)' }}
      >
        <div className="flex items-center gap-2 min-w-0">
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
            style={{ background: 'var(--th-brand)' }}
          >
            <Music2 className="w-4 h-4 text-white" />
          </div>
          {!collapsed && (
            <span
              className="font-semibold text-sm truncate"
              style={{ color: 'var(--th-text-primary)' }}
            >
              TrackHub
            </span>
          )}
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-2 px-2">
        {/* Dashboard */}
        <NavItem
          href="/dashboard"
          icon={<LayoutDashboard className="w-4 h-4" />}
          label="Dashboard"
          collapsed={collapsed}
          active={pathname === '/dashboard'}
          onNavigate={onMobileClose}
        />

        {/* Workspaces section */}
        {!collapsed && (
          <div
            className="mt-4 mb-1 px-2 flex items-center justify-between"
          >
            <span
              className="text-[11px] font-medium uppercase tracking-widest"
              style={{ color: 'var(--th-text-dim)' }}
            >
              Workspaces
            </span>
            <Link
              href="/dashboard?new=workspace"
              className="p-0.5 rounded transition-colors hover:opacity-70"
              style={{ color: 'var(--th-text-muted)' }}
            >
              <Plus className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}

        {workspaces.map((ws) => (
          <WorkspaceNavItem
            key={ws.id}
            workspace={ws}
            collapsed={collapsed}
            pathname={pathname}
            onNavigate={onMobileClose}
          />
        ))}

        {workspaces.length === 0 && !collapsed && (
          <Link
            href="/dashboard?new=workspace"
            className="flex items-center gap-2 w-full px-2 py-2 rounded-lg text-xs transition-colors hover:opacity-80 mt-1"
            style={{ color: 'var(--th-text-dim)' }}
          >
            <Plus className="w-3.5 h-3.5" />
            Create workspace
          </Link>
        )}
      </nav>

      {/* User section */}
      <div
        className="border-t p-2 shrink-0"
        style={{ borderColor: 'var(--th-border-subtle)' }}
      >
        {!collapsed && user && (
          <div className="flex items-center gap-2 px-2 py-1.5 rounded-lg mb-1">
            <UserAvatar user={user} size="sm" />
            <div className="min-w-0 flex-1">
              <p
                className="text-xs font-medium truncate"
                style={{ color: 'var(--th-text-primary)' }}
              >
                {user.display_name ?? user.username}
              </p>
              <p
                className="text-[11px] truncate"
                style={{ color: 'var(--th-text-dim)' }}
              >
                @{user.username}
              </p>
            </div>
          </div>
        )}

        <Link
          href="/profile"
          className={cn(
            'flex items-center gap-2 w-full rounded-lg px-2 py-2 text-xs transition-colors hover:opacity-80',
            collapsed && 'justify-center'
          )}
          style={{ color: 'var(--th-text-muted)' }}
        >
          <Settings className="w-4 h-4 shrink-0" />
          {!collapsed && 'Profile & settings'}
        </Link>
        <button
          onClick={handleSignOut}
          className={cn(
            'flex items-center gap-2 w-full rounded-lg px-2 py-2 text-xs transition-colors hover:opacity-80',
            collapsed && 'justify-center'
          )}
          style={{ color: 'var(--th-text-muted)' }}
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {!collapsed && 'Sign out'}
        </button>
      </div>

      {/* Collapse toggle — desktop only */}
      <button
        onClick={onToggle}
        className="hidden md:flex absolute -right-3 top-16 w-6 h-6 rounded-full border items-center justify-center transition-all hover:opacity-80 z-10"
        style={{
          background: 'var(--th-bg-panel)',
          borderColor: 'var(--th-border-default)',
          color: 'var(--th-text-muted)',
        }}
      >
        {collapsed ? (
          <ChevronRight className="w-3 h-3" />
        ) : (
          <ChevronLeft className="w-3 h-3" />
        )}
      </button>
    </aside>
  )
}

function NavItem({
  href,
  icon,
  label,
  collapsed,
  active,
  onNavigate,
}: {
  href: string
  icon: React.ReactNode
  label: string
  collapsed: boolean
  active: boolean
  onNavigate?: () => void
}) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      className={cn(
        'flex items-center gap-2.5 px-2 py-2 rounded-lg text-sm transition-all',
        collapsed && 'justify-center',
        active ? 'font-medium' : 'hover:opacity-80'
      )}
      style={{
        background: active ? 'var(--th-brand-subtle)' : 'transparent',
        color: active ? 'var(--th-brand-hover)' : 'var(--th-text-secondary)',
      }}
    >
      <span className="shrink-0">{icon}</span>
      {!collapsed && <span className="truncate">{label}</span>}
    </Link>
  )
}

function WorkspaceNavItem({
  workspace,
  collapsed,
  pathname,
  onNavigate,
}: {
  workspace: WorkspaceWithRole
  collapsed: boolean
  pathname: string
  onNavigate?: () => void
}) {
  const href = `/workspaces/${workspace.slug}`
  const isActive = pathname.startsWith(href)

  return (
    <Link
      href={href}
      onClick={onNavigate}
      className={cn(
        'flex items-center gap-2.5 px-2 py-2 rounded-lg text-sm transition-all',
        collapsed && 'justify-center',
        isActive ? 'font-medium' : 'hover:opacity-80'
      )}
      style={{
        background: isActive ? 'var(--th-brand-subtle)' : 'transparent',
        color: isActive ? 'var(--th-brand-hover)' : 'var(--th-text-secondary)',
      }}
    >
      <div
        className="w-5 h-5 rounded flex items-center justify-center shrink-0 text-[10px] font-bold"
        style={{
          background: isActive ? 'var(--th-brand)' : 'var(--th-bg-interactive)',
          color: isActive ? '#fff' : 'var(--th-text-muted)',
        }}
      >
        {workspace.avatar_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={workspace.avatar_url}
            alt={workspace.name}
            className="w-full h-full rounded object-cover"
          />
        ) : (
          getInitials(workspace.name, 'W')
        )}
      </div>
      {!collapsed && <span className="truncate">{workspace.name}</span>}
    </Link>
  )
}

function UserAvatar({
  user,
  size,
}: {
  user: UserProfile
  size: 'sm' | 'md'
}) {
  const dim = size === 'sm' ? 'w-6 h-6' : 'w-8 h-8'
  const textSize = size === 'sm' ? 'text-[10px]' : 'text-xs'

  if (user.avatar_url) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={user.avatar_url}
        alt={user.username}
        className={cn(dim, 'rounded-full object-cover shrink-0')}
      />
    )
  }

  return (
    <div
      className={cn(
        dim,
        textSize,
        'rounded-full flex items-center justify-center font-semibold shrink-0'
      )}
      style={{
        background: 'var(--th-brand-dim)',
        color: 'var(--th-brand-hover)',
      }}
    >
      {getInitials(user.display_name ?? user.username)}
    </div>
  )
}
