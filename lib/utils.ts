import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDuration(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000)
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${minutes}:${seconds.toString().padStart(2, '0')}`
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`
}

export function formatRelativeTime(dateString: string): string {
  const date = new Date(dateString)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffSecs = Math.floor(diffMs / 1000)
  const diffMins = Math.floor(diffSecs / 60)
  const diffHours = Math.floor(diffMins / 60)
  const diffDays = Math.floor(diffHours / 24)

  if (diffSecs < 60) return 'just now'
  if (diffMins < 60) return `${diffMins}m ago`
  if (diffHours < 24) return `${diffHours}h ago`
  if (diffDays < 7) return `${diffDays}d ago`
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim()
    .slice(0, 48)
}

export function getInitials(name: string | null, fallback = '?'): string {
  if (!name) return fallback
  return name
    .split(' ')
    .map((word) => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

export const SUPPORTED_AUDIO_TYPES = [
  'audio/wav',
  'audio/x-wav',
  'audio/aiff',
  'audio/x-aiff',
  'audio/mpeg',
  'audio/mp3',
  'audio/flac',
  'audio/x-flac',
  'audio/ogg',
  'audio/mp4',
  'audio/x-m4a',
  'audio/aac',
]

export const MAX_UPLOAD_SIZE = 2 * 1024 * 1024 * 1024

export function validateAudioFile(file: File): string | null {
  if (!SUPPORTED_AUDIO_TYPES.includes(file.type)) {
    return `Unsupported file type: ${file.type}. Supported: WAV, AIFF, MP3, FLAC, OGG, M4A`
  }
  if (file.size > MAX_UPLOAD_SIZE) {
    return `File too large. Maximum size is 2 GB.`
  }
  return null
}

// Extracts ~200 peak amplitude values from an audio file using Web Audio API.
// Returns null if the browser doesn't support it or decoding fails.
export async function extractWaveformPeaks(file: File, numSamples = 200): Promise<number[] | null> {
  try {
    const AudioCtx = window.AudioContext ?? (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioCtx) return null

    const arrayBuffer = await file.arrayBuffer()
    const audioCtx = new AudioCtx()
    const audioBuffer = await audioCtx.decodeAudioData(arrayBuffer)
    await audioCtx.close()

    const channelData = audioBuffer.getChannelData(0)
    const blockSize = Math.floor(channelData.length / numSamples)
    const peaks: number[] = []

    for (let i = 0; i < numSamples; i++) {
      let max = 0
      const start = i * blockSize
      for (let j = 0; j < blockSize; j++) {
        const v = Math.abs(channelData[start + j])
        if (v > max) max = v
      }
      peaks.push(Math.round(max * 1000) / 1000)
    }

    return peaks
  } catch {
    return null
  }
}
