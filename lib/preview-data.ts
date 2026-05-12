import type { WorkspaceWithRole, ActivityLog } from '@/types'
import type { TrackWithVersionRow, VersionWithDetailsRow } from '@/lib/supabase/types'

export const IS_PREVIEW = process.env.NEXT_PUBLIC_SUPABASE_URL?.includes('placeholder') ?? false

export const PREVIEW_USER = {
  id: 'preview-user',
  username: 'kimproducer',
  display_name: 'Kim Producer',
  avatar_url: null,
  bio: 'Beatmaker & mixing engineer',
  website: null,
  created_at: '2026-01-01T00:00:00Z',
}

export const PREVIEW_WORKSPACES: WorkspaceWithRole[] = [
  {
    id: 'preview-ws-1',
    slug: 'night-sessions',
    name: 'Night Sessions',
    description: 'Late-night R&B and soul project',
    avatar_url: null,
    plan: 'free',
    owner_id: 'preview-user',
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-05-10T22:00:00Z',
    role: 'owner',
  },
  {
    id: 'preview-ws-2',
    slug: 'collab-studio',
    name: 'Collab Studio',
    description: 'Joint project with the crew',
    avatar_url: null,
    plan: 'free',
    owner_id: 'preview-user',
    created_at: '2026-02-01T00:00:00Z',
    updated_at: '2026-05-08T14:30:00Z',
    role: 'admin',
  },
]

export const PREVIEW_WORKSPACE = PREVIEW_WORKSPACES[0]

export const PREVIEW_PROJECTS = [
  {
    id: 'preview-proj-1',
    name: 'Midnight Drive',
    description: 'Cinematic lo-fi with 808s',
    status: 'in_progress' as const,
    cover_url: null,
    bpm: 92,
    key: 'C# Minor',
    genre: 'Lo-Fi Hip-Hop',
    created_at: '2026-04-01T00:00:00Z',
    updated_at: '2026-05-10T22:00:00Z',
  },
  {
    id: 'preview-proj-2',
    name: 'Gold Hour',
    description: 'Summer afrobeats EP',
    status: 'in_progress' as const,
    cover_url: null,
    bpm: 106,
    key: 'F Major',
    genre: 'Afrobeats',
    created_at: '2026-04-15T00:00:00Z',
    updated_at: '2026-05-09T18:00:00Z',
  },
  {
    id: 'preview-proj-3',
    name: 'Fragments',
    description: 'Ambient textures and field recordings',
    status: 'completed' as const,
    cover_url: null,
    bpm: null,
    key: null,
    genre: 'Ambient',
    created_at: '2026-03-01T00:00:00Z',
    updated_at: '2026-04-20T10:00:00Z',
  },
]

export const PREVIEW_TRACKS: TrackWithVersionRow[] = [
  {
    id: 'preview-track-1',
    name: 'Intro (Main Mix)',
    description: 'Opening track with rain ambience',
    type: 'audio',
    color: '#7c6af7',
    position: 0,
    created_at: '2026-04-02T00:00:00Z',
    updated_at: '2026-05-10T20:00:00Z',
    latest_version_id: 'preview-ver-1',
    latest_version: {
      id: 'preview-ver-1',
      version_number: 3,
      label: 'v3 — final master',
      status: 'ready',
      duration_ms: 184000,
      created_at: '2026-05-10T20:00:00Z',
      file_assets: [
        { id: 'preview-asset-1', file_name: 'intro_final_master.wav', file_size: 52428800, mime_type: 'audio/wav' },
      ],
    },
  },
  {
    id: 'preview-track-2',
    name: 'Verse 1 Beats',
    description: '808 pattern + hi-hats',
    type: 'audio',
    color: '#4ade80',
    position: 1,
    created_at: '2026-04-05T00:00:00Z',
    updated_at: '2026-05-08T15:00:00Z',
    latest_version_id: 'preview-ver-2',
    latest_version: {
      id: 'preview-ver-2',
      version_number: 2,
      label: 'v2 — revised drum mix',
      status: 'ready',
      duration_ms: 212000,
      created_at: '2026-05-08T15:00:00Z',
      file_assets: [
        { id: 'preview-asset-2', file_name: 'verse1_beats_v2.wav', file_size: 38400000, mime_type: 'audio/wav' },
      ],
    },
  },
  {
    id: 'preview-track-3',
    name: 'Hook Vocals',
    description: 'Lead and harmonies doubled',
    type: 'audio',
    color: '#f59e0b',
    position: 2,
    created_at: '2026-04-10T00:00:00Z',
    updated_at: '2026-05-06T11:00:00Z',
    latest_version_id: 'preview-ver-3',
    latest_version: {
      id: 'preview-ver-3',
      version_number: 1,
      label: 'v1 — raw take',
      status: 'ready',
      duration_ms: 95000,
      created_at: '2026-05-06T11:00:00Z',
      file_assets: [
        { id: 'preview-asset-3', file_name: 'hook_vocals_v1.mp3', file_size: 9437184, mime_type: 'audio/mpeg' },
      ],
    },
  },
  {
    id: 'preview-track-4',
    name: 'Bridge',
    description: null,
    type: 'audio',
    color: null,
    position: 3,
    created_at: '2026-04-20T00:00:00Z',
    updated_at: '2026-04-20T00:00:00Z',
    latest_version_id: null,
    latest_version: null,
  },
]

export const PREVIEW_VERSIONS: VersionWithDetailsRow[] = [
  {
    id: 'preview-ver-1',
    version_number: 3,
    label: 'v3 — final master',
    notes: 'Pushed low end 2dB, tightened hi-hat transients. Ready for delivery.',
    status: 'ready',
    duration_ms: 184000,
    waveform_data: null,
    created_at: '2026-05-10T20:00:00Z',
    updated_at: '2026-05-10T20:00:00Z',
    uploader: [
      { id: 'preview-user', username: 'kimproducer', display_name: 'Kim Producer', avatar_url: null },
    ],
    file_assets: [
      { id: 'preview-asset-1', file_name: 'intro_final_master.wav', file_size: 52428800, mime_type: 'audio/wav' },
    ],
  },
  {
    id: 'preview-ver-1b',
    version_number: 2,
    label: 'v2 — rough mix',
    notes: 'First mix pass. Needs more low-end clarity.',
    status: 'ready',
    duration_ms: 183000,
    waveform_data: null,
    created_at: '2026-05-05T12:00:00Z',
    updated_at: '2026-05-05T12:00:00Z',
    uploader: [
      { id: 'preview-user', username: 'kimproducer', display_name: 'Kim Producer', avatar_url: null },
    ],
    file_assets: [
      { id: 'preview-asset-1b', file_name: 'intro_rough_mix.wav', file_size: 48000000, mime_type: 'audio/wav' },
    ],
  },
  {
    id: 'preview-ver-1c',
    version_number: 1,
    label: 'v1 — demo',
    notes: 'Initial demo bounce.',
    status: 'ready',
    duration_ms: 181000,
    waveform_data: null,
    created_at: '2026-04-20T09:00:00Z',
    updated_at: '2026-04-20T09:00:00Z',
    uploader: [
      { id: 'preview-user', username: 'kimproducer', display_name: 'Kim Producer', avatar_url: null },
    ],
    file_assets: [
      { id: 'preview-asset-1c', file_name: 'intro_demo.mp3', file_size: 8388608, mime_type: 'audio/mpeg' },
    ],
  },
]

export const PREVIEW_ACTIVITY: ActivityLog[] = [
  {
    id: 'act-1',
    workspace_id: 'preview-ws-1',
    project_id: 'preview-proj-1',
    track_id: 'preview-track-1',
    actor_id: 'preview-user',
    action: 'version.uploaded',
    metadata: { label: 'v3 — final master' },
    created_at: '2026-05-10T20:00:00Z',
    actor: { id: 'preview-user', username: 'kimproducer', display_name: 'Kim Producer', avatar_url: null, bio: null, website: null, created_at: '' },
  },
  {
    id: 'act-2',
    workspace_id: 'preview-ws-1',
    project_id: 'preview-proj-1',
    track_id: 'preview-track-2',
    actor_id: 'preview-user',
    action: 'version.uploaded',
    metadata: { label: 'v2 — revised drum mix' },
    created_at: '2026-05-08T15:00:00Z',
    actor: { id: 'preview-user', username: 'kimproducer', display_name: 'Kim Producer', avatar_url: null, bio: null, website: null, created_at: '' },
  },
  {
    id: 'act-3',
    workspace_id: 'preview-ws-1',
    project_id: 'preview-proj-1',
    track_id: null,
    actor_id: 'preview-user',
    action: 'track.created',
    metadata: { name: 'Bridge' },
    created_at: '2026-04-20T00:00:00Z',
    actor: { id: 'preview-user', username: 'kimproducer', display_name: 'Kim Producer', avatar_url: null, bio: null, website: null, created_at: '' },
  },
]

export const PREVIEW_MEMBERS = [
  {
    id: 'preview-user',
    username: 'kimproducer',
    display_name: 'Kim Producer',
    avatar_url: null as string | null,
    role: 'owner' as const,
    joined_at: '2026-01-01T00:00:00Z',
  },
  {
    id: 'preview-user-2',
    username: 'jlee_mix',
    display_name: 'J. Lee',
    avatar_url: null as string | null,
    role: 'editor' as const,
    joined_at: '2026-02-01T00:00:00Z',
  },
]

export interface PreviewComment {
  id: string
  version_id: string
  content: string
  timestamp_ms: number | null
  is_resolved: boolean
  created_at: string
  author_id: string
  author: { username: string; display_name: string | null; avatar_url: string | null } | null
}

export const PREVIEW_COMMENTS: PreviewComment[] = [
  {
    id: 'preview-comment-1',
    version_id: 'preview-ver-1',
    content: 'Low end is sitting perfectly now. Love the 808 punch at 0:12.',
    timestamp_ms: 12000,
    is_resolved: false,
    created_at: '2026-05-10T21:30:00Z',
    author_id: 'preview-user-2',
    author: { username: 'jlee_mix', display_name: 'J. Lee', avatar_url: null },
  },
  {
    id: 'preview-comment-2',
    version_id: 'preview-ver-1',
    content: 'Hi-hat feels a bit busy at the 0:28 mark — maybe pull it back 1dB?',
    timestamp_ms: 28000,
    is_resolved: true,
    created_at: '2026-05-10T21:45:00Z',
    author_id: 'preview-user-2',
    author: { username: 'jlee_mix', display_name: 'J. Lee', avatar_url: null },
  },
  {
    id: 'preview-comment-3',
    version_id: 'preview-ver-1',
    content: 'Overall vibe is exactly what we discussed. Ready to send to mastering.',
    timestamp_ms: null,
    is_resolved: false,
    created_at: '2026-05-11T09:00:00Z',
    author_id: 'preview-user',
    author: { username: 'kimproducer', display_name: 'Kim Producer', avatar_url: null },
  },
]

export function previewTrack(trackId: string) {
  return PREVIEW_TRACKS.find((t) => t.id === trackId) ?? PREVIEW_TRACKS[0]
}
