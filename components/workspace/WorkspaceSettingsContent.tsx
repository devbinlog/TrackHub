'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Settings, Trash2 } from 'lucide-react'
import { updateWorkspace } from '@/lib/actions/workspace'
import { toast } from '@/stores/toast'

interface WorkspaceSettingsContentProps {
  workspace: {
    id: string
    slug: string
    name: string
    description: string | null
    plan: string
  }
}

export function WorkspaceSettingsContent({ workspace }: WorkspaceSettingsContentProps) {
  const router = useRouter()
  const [name, setName] = useState(workspace.name)
  const [description, setDescription] = useState(workspace.description ?? '')
  const [isPending, startTransition] = useTransition()
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  function handleSave(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) return

    startTransition(async () => {
      const result = await updateWorkspace(workspace.id, {
        name: name.trim(),
        description: description.trim() || undefined,
      })
      if (result.error) {
        toast.error('Save failed', result.error)
      } else {
        toast.success('Settings saved')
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
          <Settings className="w-5 h-5" style={{ color: 'var(--th-brand)' }} />
        </div>
        <div>
          <h1
            className="text-xl font-semibold tracking-tight"
            style={{ color: 'var(--th-text-primary)', letterSpacing: '-0.03em' }}
          >
            Workspace settings
          </h1>
          <p className="text-sm" style={{ color: 'var(--th-text-muted)' }}>
            {workspace.name}
          </p>
        </div>
      </div>

      {/* General */}
      <section
        className="rounded-xl border p-6 mb-6"
        style={{
          background: 'var(--th-bg-surface)',
          borderColor: 'var(--th-border-subtle)',
        }}
      >
        <h2
          className="text-sm font-semibold mb-4"
          style={{ color: 'var(--th-text-primary)' }}
        >
          General
        </h2>
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label
              className="block text-xs font-medium mb-1.5"
              style={{ color: 'var(--th-text-secondary)' }}
            >
              Workspace name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={64}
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
              Description
              <span className="ml-1 font-normal" style={{ color: 'var(--th-text-dim)' }}>
                (optional)
              </span>
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              maxLength={280}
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
              URL slug
            </label>
            <div
              className="flex items-center gap-0 rounded-lg border overflow-hidden"
              style={{ borderColor: 'var(--th-border-default)' }}
            >
              <span
                className="px-3 py-2 text-sm border-r"
                style={{
                  background: 'var(--th-bg-interactive)',
                  borderColor: 'var(--th-border-default)',
                  color: 'var(--th-text-dim)',
                }}
              >
                trackhub.app/workspaces/
              </span>
              <span
                className="px-3 py-2 text-sm"
                style={{
                  background: 'var(--th-bg-input)',
                  color: 'var(--th-text-muted)',
                }}
              >
                {workspace.slug}
              </span>
            </div>
            <p className="text-xs mt-1" style={{ color: 'var(--th-text-dim)' }}>
              URL slug cannot be changed after creation.
            </p>
          </div>
          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={isPending || !name.trim()}
              className="px-5 py-2 rounded-lg text-sm font-medium transition-opacity disabled:opacity-50"
              style={{ background: 'var(--th-brand)', color: '#fff' }}
            >
              {isPending ? 'Saving...' : 'Save changes'}
            </button>
          </div>
        </form>
      </section>

      {/* Plan */}
      <section
        className="rounded-xl border p-6 mb-6"
        style={{
          background: 'var(--th-bg-surface)',
          borderColor: 'var(--th-border-subtle)',
        }}
      >
        <h2
          className="text-sm font-semibold mb-1"
          style={{ color: 'var(--th-text-primary)' }}
        >
          Plan
        </h2>
        <p className="text-sm" style={{ color: 'var(--th-text-muted)' }}>
          Currently on the{' '}
          <span
            className="font-medium capitalize"
            style={{ color: 'var(--th-brand-hover)' }}
          >
            {workspace.plan}
          </span>{' '}
          plan.
        </p>
      </section>

      {/* Danger zone */}
      <section
        className="rounded-xl border p-6"
        style={{
          borderColor: 'rgba(248, 113, 113, 0.3)',
          background: 'rgba(248, 113, 113, 0.03)',
        }}
      >
        <h2
          className="text-sm font-semibold mb-1"
          style={{ color: '#f87171' }}
        >
          Danger zone
        </h2>
        <p className="text-xs mb-4" style={{ color: 'var(--th-text-muted)' }}>
          These actions are irreversible. All projects, tracks, and files will be permanently archived.
        </p>
        {showDeleteConfirm ? (
          <div
            className="rounded-lg border p-4"
            style={{
              borderColor: 'rgba(248, 113, 113, 0.4)',
              background: 'rgba(248, 113, 113, 0.05)',
            }}
          >
            <p className="text-sm mb-3" style={{ color: 'var(--th-text-secondary)' }}>
              Type <strong style={{ color: 'var(--th-text-primary)' }}>{workspace.name}</strong> to confirm deletion.
            </p>
            <ConfirmDeleteForm
              workspaceName={workspace.name}
              onCancel={() => setShowDeleteConfirm(false)}
            />
          </div>
        ) : (
          <button
            onClick={() => setShowDeleteConfirm(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border transition-opacity hover:opacity-80"
            style={{
              borderColor: 'rgba(248, 113, 113, 0.4)',
              color: '#f87171',
              background: 'transparent',
            }}
          >
            <Trash2 className="w-4 h-4" />
            Delete workspace
          </button>
        )}
      </section>
    </div>
  )
}

function ConfirmDeleteForm({
  workspaceName,
  onCancel,
}: {
  workspaceName: string
  onCancel: () => void
}) {
  const [value, setValue] = useState('')
  const confirmed = value === workspaceName

  return (
    <div>
      <input
        type="text"
        placeholder={workspaceName}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        className="w-full px-3 py-2 rounded-lg text-sm outline-none border mb-3"
        style={{
          background: 'var(--th-bg-input)',
          borderColor: 'rgba(248, 113, 113, 0.4)',
          color: 'var(--th-text-primary)',
        }}
      />
      <div className="flex gap-2">
        <button
          onClick={onCancel}
          className="px-4 py-2 rounded-lg text-sm border"
          style={{
            borderColor: 'var(--th-border-default)',
            color: 'var(--th-text-muted)',
          }}
        >
          Cancel
        </button>
        <button
          disabled={!confirmed}
          className="px-4 py-2 rounded-lg text-sm font-medium transition-opacity disabled:opacity-40"
          style={{ background: '#ef4444', color: '#fff' }}
          onClick={() => {
            toast.info('Workspace deletion is disabled in preview mode.')
          }}
        >
          Delete permanently
        </button>
      </div>
    </div>
  )
}
