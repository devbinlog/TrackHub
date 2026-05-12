'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { X, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { createProject } from '@/lib/actions/workspace'

interface CreateProjectDialogProps {
  workspaceId: string
  open: boolean
  onClose: () => void
}

export function CreateProjectDialog({
  workspaceId,
  open,
  onClose,
}: CreateProjectDialogProps) {
  const router = useRouter()
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [bpm, setBpm] = useState('')
  const [key, setKey] = useState('')
  const [genre, setGenre] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) return

    setLoading(true)
    setError(null)

    const result = await createProject(workspaceId, {
      name: name.trim(),
      description: description.trim() || undefined,
      bpm: bpm ? parseInt(bpm) : undefined,
      key: key.trim() || undefined,
      genre: genre.trim() || undefined,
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
      setBpm('')
      setKey('')
      setGenre('')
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
            New project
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
              Project name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Summer EP Track 1"
              required
              className={inputClass}
              style={inputStyle}
            />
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
              placeholder="What is this project about?"
              rows={2}
              className={cn(inputClass, 'resize-none')}
              style={inputStyle}
            />
          </div>

          {/* Musical metadata */}
          <div className="grid grid-cols-3 gap-3">
            <div className="flex flex-col gap-1.5">
              <label
                className="text-xs font-medium"
                style={{ color: 'var(--th-text-secondary)' }}
              >
                BPM
              </label>
              <input
                type="number"
                value={bpm}
                onChange={(e) => setBpm(e.target.value)}
                placeholder="120"
                min="20"
                max="300"
                className={inputClass}
                style={inputStyle}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label
                className="text-xs font-medium"
                style={{ color: 'var(--th-text-secondary)' }}
              >
                Key
              </label>
              <input
                type="text"
                value={key}
                onChange={(e) => setKey(e.target.value)}
                placeholder="C min"
                className={inputClass}
                style={inputStyle}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label
                className="text-xs font-medium"
                style={{ color: 'var(--th-text-secondary)' }}
              >
                Genre
              </label>
              <input
                type="text"
                value={genre}
                onChange={(e) => setGenre(e.target.value)}
                placeholder="Hip-hop"
                className={inputClass}
                style={inputStyle}
              />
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
              disabled={loading || !name.trim()}
              className="flex-1 py-2.5 rounded-lg text-sm font-medium flex items-center justify-center gap-2 disabled:opacity-50"
              style={{ background: 'var(--th-brand)', color: '#fff' }}
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              Create project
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
