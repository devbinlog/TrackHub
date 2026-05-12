'use client'

import { useState, type ReactNode } from 'react'
import { Menu, Music2, FlaskConical } from 'lucide-react'
import Link from 'next/link'
import { Sidebar } from './Sidebar'
import type { UserProfile, WorkspaceWithRole } from '@/types'

const IS_PREVIEW = process.env.NEXT_PUBLIC_SUPABASE_URL?.includes('placeholder') ?? false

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

        {/* Demo mode banner */}
        {IS_PREVIEW && (
          <div
            className="shrink-0 flex items-center justify-between gap-3 px-4 py-2 text-xs"
            style={{
              background: 'rgba(124, 106, 247, 0.10)',
              borderBottom: '1px solid rgba(124, 106, 247, 0.20)',
            }}
          >
            <div className="flex items-center gap-2" style={{ color: 'var(--th-brand-hover)' }}>
              <FlaskConical className="w-3.5 h-3.5 shrink-0" />
              <span>데모 모드 — 목업 데이터로 실행 중입니다. 실제 데이터를 사용하려면 계정을 만들어주세요.</span>
            </div>
            <Link
              href="/signup"
              className="shrink-0 font-medium hover:opacity-80 transition-opacity"
              style={{ color: 'var(--th-brand)' }}
            >
              Sign up →
            </Link>
          </div>
        )}

        <main className="flex-1 overflow-y-auto" style={{ background: 'var(--th-bg-deep)' }}>
          {children}
        </main>
      </div>
    </div>
  )
}
