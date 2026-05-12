// Typed query result helpers for Supabase joined queries
// Used to safely cast joined query results until supabase gen types is run

import type { WorkspaceRole, ProjectRole } from '@/types/database'

export interface WorkspaceMembershipRow {
  role: WorkspaceRole
  joined_at: string
  workspaces: {
    id: string
    slug: string
    name: string
    description: string | null
    avatar_url: string | null
    plan: string
    created_at: string
    updated_at: string
  } | null
}

export interface ProjectMemberRow {
  role: ProjectRole
  project_id: string
}

export interface MemberWithUser {
  role: WorkspaceRole
  joined_at: string
  user: {
    id: string
    username: string
    display_name: string | null
    avatar_url: string | null
  } | null
}

export interface TrackWithVersionRow {
  id: string
  name: string
  description: string | null
  type: string
  color: string | null
  position: number
  created_at: string
  updated_at: string
  latest_version_id: string | null
  latest_version: {
    id: string
    version_number: number
    label: string | null
    status: string
    duration_ms: number | null
    created_at: string
    file_assets: {
      id: string
      file_name: string
      file_size: number
      mime_type: string
    }[]
  } | null
}

export interface VersionWithDetailsRow {
  id: string
  version_number: number
  label: string | null
  notes: string | null
  status: string
  duration_ms: number | null
  waveform_data: number[] | null
  created_at: string
  updated_at: string
  uploader: {
    id: string
    username: string
    display_name: string | null
    avatar_url: string | null
  }[] | null
  file_assets: {
    id: string
    file_name: string
    file_size: number
    mime_type: string
  }[] | null
}

export interface ActivityLogRow {
  id: string
  action: string
  metadata: Record<string, unknown> | null
  created_at: string
  actor: {
    username: string
    display_name: string | null
    avatar_url: string | null
  } | null
}
