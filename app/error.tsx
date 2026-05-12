'use client'

import { useEffect } from 'react'
import { Music2, RefreshCw } from 'lucide-react'

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('[TrackHub] Unhandled error:', error)
  }, [error])

  return (
    <html>
      <body style={{ background: '#0a0a0b', margin: 0, fontFamily: 'sans-serif' }}>
        <div
          style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.5rem',
          }}
        >
          <div style={{ textAlign: 'center', maxWidth: '24rem' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
                marginBottom: '2.5rem',
              }}
            >
              <div
                style={{
                  width: '2rem',
                  height: '2rem',
                  borderRadius: '0.5rem',
                  background: '#7c6af7',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Music2 size={16} color="white" />
              </div>
              <span style={{ color: '#f2f2f4', fontWeight: 600 }}>TrackHub</span>
            </div>
            <h1
              style={{
                fontSize: '1.25rem',
                fontWeight: 600,
                color: '#f2f2f4',
                marginBottom: '0.75rem',
              }}
            >
              Something went wrong
            </h1>
            <p
              style={{
                fontSize: '0.875rem',
                color: '#6b6b7a',
                marginBottom: '2rem',
              }}
            >
              An unexpected error occurred. Please try refreshing the page.
            </p>
            <button
              onClick={reset}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.625rem 1.25rem',
                borderRadius: '0.5rem',
                background: '#7c6af7',
                color: '#fff',
                fontSize: '0.875rem',
                fontWeight: 500,
                border: 'none',
                cursor: 'pointer',
              }}
            >
              <RefreshCw size={14} />
              Try again
            </button>
          </div>
        </div>
      </body>
    </html>
  )
}
