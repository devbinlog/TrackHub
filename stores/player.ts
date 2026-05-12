import { create } from 'zustand'

interface PlayerStore {
  activeVersionId: string | null
  isPlaying: boolean
  currentTime: number
  duration: number
  volume: number
  isMuted: boolean
  setActiveVersion: (versionId: string | null) => void
  setIsPlaying: (playing: boolean) => void
  setCurrentTime: (time: number) => void
  setDuration: (duration: number) => void
  setVolume: (volume: number) => void
  setMuted: (muted: boolean) => void
  stop: () => void
}

export const usePlayerStore = create<PlayerStore>((set) => ({
  activeVersionId: null,
  isPlaying: false,
  currentTime: 0,
  duration: 0,
  volume: 1,
  isMuted: false,
  setActiveVersion: (versionId) =>
    set({ activeVersionId: versionId, isPlaying: false, currentTime: 0, duration: 0 }),
  setIsPlaying: (playing) => set({ isPlaying: playing }),
  setCurrentTime: (time) => set({ currentTime: time }),
  setDuration: (duration) => set({ duration }),
  setVolume: (volume) => set({ volume }),
  setMuted: (muted) => set({ isMuted: muted }),
  stop: () =>
    set({ activeVersionId: null, isPlaying: false, currentTime: 0, duration: 0 }),
}))
