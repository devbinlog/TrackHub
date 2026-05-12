'use client'

import { useState, type ReactNode } from 'react'
import { Menu, Music2 } from 'lucide-react'
import { Sidebar } from './Sidebar'
import type { UserProfile, WorkspaceWithRole } from '@/types'

interface AppShellProps {
  user: UserProfile | null
  workspaces: WorkspaceWithRole[]
  children: ReactNode
}

export function AppShell({ user, workspaces, children }: AppShellProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: 'var(--th-bg-deep)' }}>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 md:hidden"
          style={{ background: 'rgba(0,0,0,0.6)' }}
          onClick={() => setMobileOpen(false)}
        />
      )}

      <Sidebar
        user={user}
        workspaces={workspaces}
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
      />

      <div className="flex flex-col flex-1 overflow-hidden min-w-0">
        {/* Mobile top bar */}
        <header
          className="md:hidden h-14 flex items-center gap-3 px-4 border-b shrink-0"
          style={{
            background: 'var(--th-bg-panel)',
            borderColor: 'var(--th-border-subtle)',
          }}
        >
          <button
            onClick={() => setMobileOpen(true)}
            className="p-2 rounded-lg hover:opacity-70 transition-opacity"
            style={{ color: 'var(--th-text-muted)' }}
          >
            <Menu className="w-5 h-5" />
          </button>
          <div
            className="w-6 h-6 rounded-md flex items-center justify-center"
            style={{ background: 'var(--th-brand)' }}
          >
            <Music2 className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="font-semibold text-sm" style={{ color: 'var(--th-text-primary)' }}>
            TrackHub
          </span>
        </header>

        <main className="flex-1 overflow-y-auto" style={{ background: 'var(--th-bg-deep)' }}>
          {children}
        </main>
      </div>
    </div>
  )
}
