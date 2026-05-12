'use client'

import { useEffect } from 'react'
import { X, CheckCircle2, AlertCircle, Info } from 'lucide-react'
import { useToastStore, type ToastItem } from '@/stores/toast'
import { cn } from '@/lib/utils'

export function ToastContainer() {
  const { toasts } = useToastStore()

  return (
    <div
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 pointer-events-none"
      aria-live="polite"
      aria-atomic="false"
    >
      {toasts.map((toast) => (
        <ToastCard key={toast.id} toast={toast} />
      ))}
    </div>
  )
}

function ToastCard({ toast }: { toast: ToastItem }) {
  const { remove } = useToastStore()

  useEffect(() => {
    return () => {}
  }, [])

  const icons = {
    success: <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: '#4ade80' }} />,
    error: <AlertCircle className="w-4 h-4 shrink-0" style={{ color: '#f87171' }} />,
    info: <Info className="w-4 h-4 shrink-0" style={{ color: 'var(--th-brand-hover)' }} />,
  }

  return (
    <div
      className={cn(
        'pointer-events-auto flex items-start gap-3 w-80 rounded-xl px-4 py-3 border shadow-xl',
        'animate-in slide-in-from-bottom-2 fade-in duration-200'
      )}
      style={{
        background: 'var(--th-bg-elevated)',
        borderColor: 'var(--th-border-default)',
      }}
    >
      <div className="mt-0.5">{icons[toast.type]}</div>
      <div className="flex-1 min-w-0">
        <p
          className="text-sm font-medium"
          style={{ color: 'var(--th-text-primary)' }}
        >
          {toast.title}
        </p>
        {toast.description && (
          <p
            className="text-xs mt-0.5"
            style={{ color: 'var(--th-text-muted)' }}
          >
            {toast.description}
          </p>
        )}
      </div>
      <button
        onClick={() => remove(toast.id)}
        className="shrink-0 mt-0.5 hover:opacity-70 transition-opacity"
        style={{ color: 'var(--th-text-dim)' }}
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  )
}
