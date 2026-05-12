'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { X, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { createTrack } from '@/lib/actions/track'

interface CreateTrackDialogProps {
  projectId: string
  open: boolean
  onClose: () => void
}

const TRACK_TYPES = [
  { value: 'master', label: 'Master', color: '#7c6af7' },
  { value: 'stem', label: 'Stem', color: '#27c55a' },
  { value: 'demo', label: 'Demo', color: '#f5b731' },
  { value: 'reference', label: 'Reference', color: '#4b8cf5' },
  { value: 'bounce', label: 'Bounce', color: '#f24b4b' },
] as const

export function CreateTrackDialog({
  projectId,
  open,
  onClose,
}: CreateTrackDialogProps) {
  const router = useRouter()
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [type, setType] = useState<'master' | 'stem' | 'demo' | 'reference' | 'bounce'>('master')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) return

    setLoading(true)
    setError(null)

    const result = await createTrack(projectId, {
      name: name.trim(),
      description: description.trim() || undefined,
      type,
    })

    if (result.error) {
      setError(result.error)
      setLoading(false)
      return
    }

    handleClose()
    router.refresh()
  }

  function handleClose() {
    if (!loading) {
      setName('')
      setDescription('')
      setType('master')
      setError(null)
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
            Add track
          </h2>
          <button
            onClick={handleClose}
            className="p-1 rounded-lg hover:opacity-70 transition-opacity"
            style={{ color: 'var(--th-text-muted)' }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label
              className="text-xs font-medium"
              style={{ color: 'var(--th-text-secondary)' }}
            >
              Track name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Verse Lead Vocal"
              required
              autoFocus
              className={inputClass}
              style={inputStyle}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              className="text-xs font-medium"
              style={{ color: 'var(--th-text-secondary)' }}
            >
              Type
            </label>
            <div className="flex flex-wrap gap-2">
              {TRACK_TYPES.map((t) => (
                <button
                  key={t.value}
                  type="button"
                  onClick={() => setType(t.value)}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all border"
                  style={{
                    background:
                      type === t.value ? `${t.color}20` : 'var(--th-bg-interactive)',
                    borderColor:
                      type === t.value ? `${t.color}60` : 'var(--th-border-subtle)',
                    color: type === t.value ? t.color : 'var(--th-text-secondary)',
                  }}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <label
                className="text-xs font-medium"
                style={{ color: 'var(--th-text-secondary)' }}
              >
                Description
              </label>
              <span
                className="text-[11px]"
                style={{ color: 'var(--th-text-dim)' }}
              >
                Optional
              </span>
            </div>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Notes about this track..."
              rows={2}
              className={cn(inputClass, 'resize-none')}
              style={inputStyle}
            />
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

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={handleClose}
              className="flex-1 py-2.5 rounded-lg text-sm border hover:opacity-80 transition-opacity"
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
              disabled={loading || !name.trim()}
              className="flex-1 py-2.5 rounded-lg text-sm font-medium flex items-center justify-center gap-2 disabled:opacity-50"
              style={{ background: 'var(--th-brand)', color: '#fff' }}
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              Add track
            </button>
          </div>
        </form>
      </div>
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
