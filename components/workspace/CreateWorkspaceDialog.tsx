'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { X, Loader2 } from 'lucide-react'
import { cn, generateSlug } from '@/lib/utils'
import { createWorkspace } from '@/lib/actions/workspace'

interface CreateWorkspaceDialogProps {
  open: boolean
  onClose: () => void
}

export function CreateWorkspaceDialog({
  open,
  onClose,
}: CreateWorkspaceDialogProps) {
  const router = useRouter()
  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false)

  function handleNameChange(val: string) {
    setName(val)
    if (!slugManuallyEdited) {
      setSlug(generateSlug(val))
    }
  }

  function handleSlugChange(val: string) {
    setSlugManuallyEdited(true)
    setSlug(val.toLowerCase().replace(/[^a-z0-9-]/g, ''))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim() || !slug.trim()) return

    setLoading(true)
    setError(null)

    const result = await createWorkspace({ name: name.trim(), slug, description: description.trim() || undefined })

    if (result.error) {
      setError(result.error)
      setLoading(false)
      return
    }

    onClose()
    router.push(`/workspaces/${slug}`)
    router.refresh()
  }

  function handleClose() {
    if (!loading) {
      setName('')
      setSlug('')
      setDescription('')
      setError(null)
      setSlugManuallyEdited(false)
      onClose()
    }
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0"
        style={{ background: 'rgba(0,0,0,0.7)' }}
        onClick={handleClose}
      />
      <div
        className="relative w-full max-w-md rounded-2xl border p-6 shadow-2xl"
        style={{
          background: 'var(--th-bg-surface)',
          borderColor: 'var(--th-border-default)',
        }}
      >
        <div className="flex items-center justify-between mb-6">
          <h2
            className="font-semibold text-base tracking-tight"
            style={{ color: 'var(--th-text-primary)' }}
          >
            Create workspace
          </h2>
          <button
            onClick={handleClose}
            className="p-1 rounded-lg transition-colors hover:opacity-70"
            style={{ color: 'var(--th-text-muted)' }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Field label="Workspace name">
            <input
              type="text"
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="My Studio"
              required
              className={inputClass}
              style={inputStyle}
            />
          </Field>

          <Field label="URL slug" hint={`trackhub.app/workspaces/${slug || 'your-slug'}`}>
            <input
              type="text"
              value={slug}
              onChange={(e) => handleSlugChange(e.target.value)}
              placeholder="my-studio"
              required
              className={inputClass}
              style={inputStyle}
            />
          </Field>

          <Field label="Description" optional>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What this workspace is for..."
              rows={2}
              className={cn(inputClass, 'resize-none')}
              style={inputStyle}
            />
          </Field>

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

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={handleClose}
              className="flex-1 py-2.5 rounded-lg text-sm border transition-all hover:opacity-80"
              style={{
                borderColor: 'var(--th-border-default)',
                color: 'var(--th-text-secondary)',
                background: 'transparent',
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !name.trim() || !slug.trim()}
              className="flex-1 py-2.5 rounded-lg text-sm font-medium flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ background: 'var(--th-brand)', color: '#fff' }}
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              Create workspace
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function Field({
  label,
  hint,
  optional,
  children,
}: {
  label: string
  hint?: string
  optional?: boolean
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between">
        <label className="text-xs font-medium" style={{ color: 'var(--th-text-secondary)' }}>
          {label}
        </label>
        {optional && (
          <span className="text-[11px]" style={{ color: 'var(--th-text-dim)' }}>
            Optional
          </span>
        )}
      </div>
      {children}
      {hint && (
        <p className="text-[11px]" style={{ color: 'var(--th-text-dim)' }}>
          {hint}
        </p>
      )}
    </div>
  )
}

const inputClass = cn(
  'w-full px-3 py-2.5 rounded-lg text-sm outline-none transition-all border',
  'focus:ring-1 focus:ring-[var(--th-brand)]'
)

const inputStyle = {
  background: 'var(--th-bg-interactive)',
  borderColor: 'var(--th-border-default)',
  color: 'var(--th-text-primary)',
}
