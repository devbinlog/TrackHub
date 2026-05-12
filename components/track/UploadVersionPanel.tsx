'use client'

import { useState, useRef } from 'react'
import { X, Upload, FileAudio, Loader2, Check } from 'lucide-react'
import { cn, formatFileSize, validateAudioFile, extractWaveformPeaks } from '@/lib/utils'
import { uploadTrackVersion } from '@/lib/actions/track'

interface UploadVersionPanelProps {
  trackId: string
  nextVersionNumber: number
  onClose: () => void
  onSuccess: (versionId: string) => void
}

export function UploadVersionPanel({
  trackId,
  nextVersionNumber,
  onClose,
  onSuccess,
}: UploadVersionPanelProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File | null>(null)
  const [label, setLabel] = useState('')
  const [notes, setNotes] = useState('')
  const [uploadState, setUploadState] = useState<
    'idle' | 'uploading' | 'complete' | 'error'
  >('idle')
  const [error, setError] = useState<string | null>(null)
  const [dragOver, setDragOver] = useState(false)
  const [waveformPeaks, setWaveformPeaks] = useState<number[] | null>(null)
  const [analyzingWaveform, setAnalyzingWaveform] = useState(false)

  function handleFileSelect(selected: File) {
    const validationError = validateAudioFile(selected)
    if (validationError) {
      setError(validationError)
      return
    }
    setFile(selected)
    setWaveformPeaks(null)
    setError(null)

    // Extract peaks in background — non-blocking
    setAnalyzingWaveform(true)
    extractWaveformPeaks(selected).then((peaks) => {
      setWaveformPeaks(peaks)
      setAnalyzingWaveform(false)
    })
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    setDragOver(false)
    const dropped = e.dataTransfer.files[0]
    if (dropped) handleFileSelect(dropped)
  }

  async function handleUpload() {
    if (!file) return
    setUploadState('uploading')
    setError(null)

    const formData = new FormData()
    formData.set('file', file)
    if (label) formData.set('label', label)
    if (notes) formData.set('notes', notes)
    if (waveformPeaks) formData.set('waveform', JSON.stringify(waveformPeaks))

    const result = await uploadTrackVersion(trackId, formData)

    if (result.error || !result.data) {
      setError(result.error ?? 'Upload failed.')
      setUploadState('error')
      return
    }

    setUploadState('complete')
    setTimeout(() => {
      onSuccess(result.data!.versionId)
    }, 800)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0"
        style={{ background: 'rgba(0,0,0,0.75)' }}
        onClick={uploadState === 'uploading' ? undefined : onClose}
      />
      <div
        className="relative w-full max-w-lg rounded-2xl border p-6 shadow-2xl"
        style={{
          background: 'var(--th-bg-surface)',
          borderColor: 'var(--th-border-default)',
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2
              className="font-semibold text-base tracking-tight"
              style={{ color: 'var(--th-text-primary)' }}
            >
              Upload version {nextVersionNumber}
            </h2>
            <p
              className="text-xs mt-0.5"
              style={{ color: 'var(--th-text-muted)' }}
            >
              WAV, AIFF, MP3, FLAC, OGG, M4A — up to 2 GB
            </p>
          </div>
          {uploadState !== 'uploading' && (
            <button
              onClick={onClose}
              className="p-1 rounded-lg hover:opacity-70 transition-opacity"
              style={{ color: 'var(--th-text-muted)' }}
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {uploadState === 'complete' ? (
          <div
            className="flex flex-col items-center justify-center py-8 rounded-xl border"
            style={{
              background: 'rgba(39, 197, 90, 0.08)',
              borderColor: 'rgba(39, 197, 90, 0.25)',
            }}
          >
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center mb-3"
              style={{ background: 'rgba(39, 197, 90, 0.2)' }}
            >
              <Check className="w-6 h-6" style={{ color: 'var(--th-green)' }} />
            </div>
            <p
              className="font-medium text-sm"
              style={{ color: 'var(--th-green)' }}
            >
              Upload complete
            </p>
            <p
              className="text-xs mt-1"
              style={{ color: 'var(--th-text-muted)' }}
            >
              Loading player...
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {/* Drop zone */}
            <div
              className={cn(
                'relative rounded-xl border-2 border-dashed p-8 transition-all cursor-pointer text-center',
                dragOver && 'border-opacity-100 scale-[1.01]'
              )}
              style={{
                borderColor: dragOver
                  ? 'var(--th-brand)'
                  : file
                  ? 'var(--th-green)'
                  : 'var(--th-border-default)',
                background: dragOver
                  ? 'var(--th-brand-subtle)'
                  : file
                  ? 'rgba(39, 197, 90, 0.04)'
                  : 'var(--th-bg-interactive)',
              }}
              onDragOver={(e) => {
                e.preventDefault()
                setDragOver(true)
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="audio/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0]
                  if (f) handleFileSelect(f)
                }}
              />
              {file ? (
                <div className="flex flex-col items-center gap-2">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center"
                    style={{ background: 'rgba(39, 197, 90, 0.15)' }}
                  >
                    <FileAudio
                      className="w-5 h-5"
                      style={{ color: 'var(--th-green)' }}
                    />
                  </div>
                  <div>
                    <p
                      className="text-sm font-medium"
                      style={{ color: 'var(--th-text-primary)' }}
                    >
                      {file.name}
                    </p>
                    <p
                      className="text-xs mt-0.5 flex items-center gap-1.5"
                      style={{ color: 'var(--th-text-muted)' }}
                    >
                      {formatFileSize(file.size)}
                      {analyzingWaveform && (
                        <>
                          <span style={{ color: 'var(--th-text-dim)' }}>·</span>
                          <Loader2 className="w-3 h-3 animate-spin inline" />
                          <span>Analyzing waveform...</span>
                        </>
                      )}
                      {!analyzingWaveform && waveformPeaks && (
                        <>
                          <span style={{ color: 'var(--th-text-dim)' }}>·</span>
                          <span style={{ color: 'var(--th-green)' }}>Waveform ready</span>
                        </>
                      )}
                    </p>
                  </div>
                  <p
                    className="text-xs"
                    style={{ color: 'var(--th-text-dim)' }}
                  >
                    Click to change file
                  </p>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center"
                    style={{ background: 'var(--th-bg-surface)' }}
                  >
                    <Upload
                      className="w-5 h-5"
                      style={{ color: 'var(--th-text-muted)' }}
                    />
                  </div>
                  <div>
                    <p
                      className="text-sm font-medium"
                      style={{ color: 'var(--th-text-primary)' }}
                    >
                      Drop audio file here
                    </p>
                    <p
                      className="text-xs mt-0.5"
                      style={{ color: 'var(--th-text-muted)' }}
                    >
                      or click to browse
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Metadata */}
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <label
                    className="text-xs font-medium"
                    style={{ color: 'var(--th-text-secondary)' }}
                  >
                    Version label
                  </label>
                  <span
                    className="text-[11px]"
                    style={{ color: 'var(--th-text-dim)' }}
                  >
                    Optional
                  </span>
                </div>
                <input
                  type="text"
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  placeholder="Rough mix"
                  className={inputClass}
                  style={inputStyle}
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label
                  className="text-xs font-medium"
                  style={{ color: 'var(--th-text-secondary)' }}
                >
                  Notes
                </label>
                <span
                  className="text-[11px]"
                  style={{ color: 'var(--th-text-dim)' }}
                >
                  Optional
                </span>
              </div>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="What changed in this version..."
                rows={2}
                className={cn(inputClass, 'resize-none')}
                style={inputStyle}
              />
            </div>

            {(error || uploadState === 'error') && (
              <p
                className="text-xs rounded-lg px-3 py-2 border"
                style={{
                  color: 'var(--th-red)',
                  background: 'rgba(242, 75, 75, 0.08)',
                  borderColor: 'rgba(242, 75, 75, 0.20)',
                }}
              >
                {error ?? 'Upload failed. Please try again.'}
              </p>
            )}

            {/* Actions */}
            <div className="flex gap-3 pt-1">
              <button
                type="button"
                onClick={onClose}
                disabled={uploadState === 'uploading'}
                className="flex-1 py-2.5 rounded-lg text-sm border transition-all hover:opacity-80 disabled:opacity-50"
                style={{
                  borderColor: 'var(--th-border-default)',
                  color: 'var(--th-text-secondary)',
                  background: 'transparent',
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleUpload}
                disabled={!file || uploadState === 'uploading'}
                className="flex-1 py-2.5 rounded-lg text-sm font-medium flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ background: 'var(--th-brand)', color: '#fff' }}
              >
                {uploadState === 'uploading' ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4" />
                    Upload
                  </>
                )}
              </button>
            </div>
          </div>
        )}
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
