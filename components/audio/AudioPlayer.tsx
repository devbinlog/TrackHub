'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  X,
  Loader2,
  SkipBack,
} from 'lucide-react'
import { formatDuration } from '@/lib/utils'
import { generateSignedUrl } from '@/lib/actions/track'
import WaveSurfer from 'wavesurfer.js'

interface AudioPlayerProps {
  versionId: string
  trackName?: string
  waveformPeaks?: number[] | null
  onClose: () => void
  onTimestampClick?: (ms: number) => void
  initialTimestampMs?: number
}

export function AudioPlayer({
  versionId,
  trackName,
  waveformPeaks,
  onClose,
  onTimestampClick,
  initialTimestampMs,
}: AudioPlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const wavesurferRef = useRef<WaveSurfer | null>(null)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(false)
  const [volume, setVolume] = useState(0.8)
  const [duration, setDuration] = useState(0)
  const [currentTime, setCurrentTime] = useState(0)

  const initWaveSurfer = useCallback(
    async (url: string) => {
      if (!containerRef.current) return

      if (wavesurferRef.current) {
        wavesurferRef.current.destroy()
      }

      const ws = WaveSurfer.create({
        container: containerRef.current,
        waveColor: 'rgba(124, 106, 247, 0.45)',
        progressColor: '#7c6af7',
        cursorColor: 'rgba(242, 242, 244, 0.8)',
        cursorWidth: 1,
        barWidth: 2,
        barGap: 1,
        barRadius: 2,
        height: 64,
        normalize: true,
        interact: true,
      })

      wavesurferRef.current = ws

      ws.on('ready', () => {
        setDuration(ws.getDuration())
        setLoading(false)
        if (initialTimestampMs !== undefined) {
          ws.seekTo(initialTimestampMs / 1000 / ws.getDuration())
        }
        ws.play()
        setPlaying(true)
      })

      ws.on('timeupdate', (t) => setCurrentTime(t))
      ws.on('finish', () => setPlaying(false))
      ws.on('error', () => {
        setError('Failed to load audio.')
        setLoading(false)
      })

      ws.setVolume(volume)
      // Pass pre-computed peaks to skip client-side audio decoding when available
      await ws.load(url, waveformPeaks ? [waveformPeaks] : undefined)
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [initialTimestampMs, waveformPeaks]
  )

  useEffect(() => {
    async function load() {
      setLoading(true)
      setError(null)

      const result = await generateSignedUrl(versionId)
      if (result.error || !result.data) {
        setError(result.error ?? 'Failed to load audio.')
        setLoading(false)
        return
      }

      await initWaveSurfer(result.data.url)
    }

    load()

    return () => {
      wavesurferRef.current?.destroy()
      wavesurferRef.current = null
    }
  }, [versionId, initWaveSurfer])

  function handlePlayPause() {
    const ws = wavesurferRef.current
    if (!ws) return
    ws.playPause()
    setPlaying(ws.isPlaying())
  }

  function handleMute() {
    const ws = wavesurferRef.current
    if (!ws) return
    if (muted) {
      ws.setVolume(volume)
      ws.setMuted(false)
    } else {
      ws.setMuted(true)
    }
    setMuted(!muted)
  }

  function handleVolumeChange(e: React.ChangeEvent<HTMLInputElement>) {
    const v = parseFloat(e.target.value)
    setVolume(v)
    wavesurferRef.current?.setVolume(v)
    if (muted && v > 0) setMuted(false)
  }

  function handleRestart() {
    wavesurferRef.current?.seekTo(0)
  }

  return (
    <div
      className="border-t px-6 py-4 shrink-0"
      style={{
        background: 'var(--th-bg-panel)',
        borderColor: 'var(--th-border-subtle)',
      }}
    >
      {error ? (
        <div className="flex items-center justify-between">
          <p className="text-sm" style={{ color: 'var(--th-red)' }}>
            {error}
          </p>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:opacity-70 transition-opacity"
            style={{ color: 'var(--th-text-muted)' }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {/* Waveform */}
          <div
            className="rounded-lg overflow-hidden relative"
            style={{ background: 'var(--th-waveform-bg)' }}
          >
            {loading && (
              <div
                className="absolute inset-0 flex items-center justify-center z-10"
                style={{ background: 'var(--th-waveform-bg)' }}
              >
                <Loader2
                  className="w-5 h-5 animate-spin"
                  style={{ color: 'var(--th-brand)' }}
                />
              </div>
            )}
            <div ref={containerRef} className="w-full" />
          </div>

          {/* Controls */}
          <div className="flex items-center gap-4">
            {/* Play controls */}
            <div className="flex items-center gap-2">
              <button
                onClick={handleRestart}
                className="p-1.5 rounded-lg transition-colors hover:opacity-70"
                style={{ color: 'var(--th-text-muted)' }}
                title="Restart"
              >
                <SkipBack className="w-4 h-4" />
              </button>
              <button
                onClick={handlePlayPause}
                disabled={loading}
                className="w-8 h-8 rounded-full flex items-center justify-center transition-all hover:opacity-90 disabled:opacity-50"
                style={{ background: 'var(--th-brand)' }}
              >
                {playing ? (
                  <Pause className="w-4 h-4 text-white" />
                ) : (
                  <Play className="w-4 h-4 text-white" />
                )}
              </button>
            </div>

            {/* Time */}
            <span
              className="text-xs tabular-nums font-mono shrink-0"
              style={{ color: 'var(--th-text-muted)' }}
            >
              {formatDuration(currentTime * 1000)} /{' '}
              {formatDuration(duration * 1000)}
            </span>

            {/* Track name */}
            {trackName && (
              <span
                className="text-xs truncate flex-1 min-w-0"
                style={{ color: 'var(--th-text-secondary)' }}
              >
                {trackName}
              </span>
            )}

            <div className="flex items-center gap-2 ml-auto shrink-0">
              {/* Volume */}
              <button
                onClick={handleMute}
                className="p-1 hover:opacity-70 transition-opacity"
                style={{ color: 'var(--th-text-muted)' }}
              >
                {muted ? (
                  <VolumeX className="w-4 h-4" />
                ) : (
                  <Volume2 className="w-4 h-4" />
                )}
              </button>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={muted ? 0 : volume}
                onChange={handleVolumeChange}
                className="w-20 accent-[var(--th-brand)] cursor-pointer"
                style={{ accentColor: 'var(--th-brand)' }}
              />
            </div>

            {/* Close */}
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg hover:opacity-70 transition-opacity"
              style={{ color: 'var(--th-text-muted)' }}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
