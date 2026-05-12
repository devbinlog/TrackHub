export type { Database, WorkspaceRole, ProjectRole, ProjectStatus, TrackType, VersionStatus, InvitationStatus } from './database'

// Derived types with joined data for UI
export interface UserProfile {
  id: string
  username: string
  display_name: string | null
  avatar_url: string | null
  bio: string | null
  website: string | null
  created_at: string
}

export interface Workspace {
  id: string
  owner_id: string
  slug: string
  name: string
  description: string | null
  avatar_url: string | null
  plan: string
  created_at: string
  updated_at: string
}

export interface WorkspaceMember {
  id: string
  workspace_id: string
  user_id: string
  role: import('./database').WorkspaceRole
  joined_at: string
  user?: UserProfile
}

export interface WorkspaceWithRole extends Workspace {
  role: import('./database').WorkspaceRole
  member_count?: number
}

export interface Project {
  id: string
  workspace_id: string
  owner_id: string
  name: string
  description: string | null
  status: import('./database').ProjectStatus
  cover_url: string | null
  bpm: number | null
  key: string | null
  genre: string | null
  created_at: string
  updated_at: string
}

export interface ProjectWithStats extends Project {
  track_count?: number
  member_count?: number
  last_updated?: string
}

export interface Track {
  id: string
  project_id: string
  created_by: string
  name: string
  description: string | null
  type: import('./database').TrackType
  color: string | null
  position: number
  latest_version_id: string | null
  created_at: string
  updated_at: string
}

export interface TrackWithLatestVersion extends Track {
  latest_version?: TrackVersion & { file_asset?: FileAsset }
}

export interface TrackVersion {
  id: string
  track_id: string
  uploaded_by: string
  version_number: number
  label: string | null
  notes: string | null
  status: import('./database').VersionStatus
  duration_ms: number | null
  waveform_data: number[] | null
  created_at: string
  updated_at: string
}

export interface TrackVersionWithDetails extends TrackVersion {
  file_asset?: FileAsset
  uploader?: UserProfile
  comment_count?: number
}

export interface FileAsset {
  id: string
  version_id: string
  storage_path: string
  file_name: string
  file_size: number
  mime_type: string
  checksum: string | null
  created_at: string
}

export interface Comment {
  id: string
  version_id: string
  author_id: string
  content: string
  timestamp_ms: number | null
  is_resolved: boolean
  parent_id: string | null
  created_at: string
  updated_at: string
  author?: UserProfile
  replies?: Comment[]
}

export interface Invitation {
  id: string
  workspace_id: string
  invited_by: string
  email: string
  role: import('./database').WorkspaceRole
  token: string
  status: import('./database').InvitationStatus
  expires_at: string
  created_at: string
  inviter?: UserProfile
  workspace?: Workspace
}

export interface ActivityLog {
  id: string
  workspace_id: string
  project_id: string | null
  track_id: string | null
  actor_id: string
  action: string
  metadata: Record<string, unknown> | null
  created_at: string
  actor?: UserProfile
}

// Form input types
export interface CreateWorkspaceInput {
  name: string
  slug: string
  description?: string
}

export interface CreateProjectInput {
  name: string
  description?: string
  bpm?: number
  key?: string
  genre?: string
}

export interface CreateTrackInput {
  name: string
  description?: string
  type?: import('./database').TrackType
  color?: string
}

export interface UploadVersionInput {
  track_id: string
  file: File
  label?: string
  notes?: string
}

export interface CreateCommentInput {
  version_id: string
  content: string
  timestamp_ms?: number
  parent_id?: string
}

// API response types
export interface ActionResult<T = void> {
  data: T | null
  error: string | null
}

// Upload state
export interface UploadState {
  status: 'idle' | 'uploading' | 'processing' | 'complete' | 'error'
  progress: number
  fileName: string | null
  error: string | null
}
