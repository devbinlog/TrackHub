export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type WorkspaceRole = 'owner' | 'admin' | 'editor' | 'viewer'
export type ProjectRole = 'owner' | 'editor' | 'reviewer' | 'viewer'
export type ProjectStatus = 'active' | 'archived' | 'completed'
export type TrackType = 'master' | 'stem' | 'demo' | 'reference' | 'bounce'
export type VersionStatus = 'pending' | 'processing' | 'ready' | 'failed'
export type InvitationStatus = 'pending' | 'accepted' | 'declined' | 'expired'

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          username: string
          display_name: string | null
          avatar_url: string | null
          bio: string | null
          website: string | null
          created_at: string
          updated_at: string
          deleted_at: string | null
        }
        Insert: {
          id: string
          username: string
          display_name?: string | null
          avatar_url?: string | null
          bio?: string | null
          website?: string | null
          created_at?: string
          updated_at?: string
          deleted_at?: string | null
        }
        Update: {
          username?: string
          display_name?: string | null
          avatar_url?: string | null
          bio?: string | null
          website?: string | null
          updated_at?: string
          deleted_at?: string | null
        }
      }
      workspaces: {
        Row: {
          id: string
          owner_id: string
          slug: string
          name: string
          description: string | null
          avatar_url: string | null
          plan: string
          created_at: string
          updated_at: string
          deleted_at: string | null
        }
        Insert: {
          id?: string
          owner_id: string
          slug: string
          name: string
          description?: string | null
          avatar_url?: string | null
          plan?: string
          created_at?: string
          updated_at?: string
          deleted_at?: string | null
        }
        Update: {
          slug?: string
          name?: string
          description?: string | null
          avatar_url?: string | null
          plan?: string
          updated_at?: string
          deleted_at?: string | null
        }
      }
      workspace_members: {
        Row: {
          id: string
          workspace_id: string
          user_id: string
          role: WorkspaceRole
          joined_at: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          workspace_id: string
          user_id: string
          role?: WorkspaceRole
          joined_at?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          role?: WorkspaceRole
          updated_at?: string
        }
      }
      projects: {
        Row: {
          id: string
          workspace_id: string
          owner_id: string
          name: string
          description: string | null
          status: ProjectStatus
          cover_url: string | null
          bpm: number | null
          key: string | null
          genre: string | null
          created_at: string
          updated_at: string
          deleted_at: string | null
        }
        Insert: {
          id?: string
          workspace_id: string
          owner_id: string
          name: string
          description?: string | null
          status?: ProjectStatus
          cover_url?: string | null
          bpm?: number | null
          key?: string | null
          genre?: string | null
          created_at?: string
          updated_at?: string
          deleted_at?: string | null
        }
        Update: {
          name?: string
          description?: string | null
          status?: ProjectStatus
          cover_url?: string | null
          bpm?: number | null
          key?: string | null
          genre?: string | null
          updated_at?: string
          deleted_at?: string | null
        }
      }
      project_members: {
        Row: {
          id: string
          project_id: string
          user_id: string
          role: ProjectRole
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          project_id: string
          user_id: string
          role?: ProjectRole
          created_at?: string
          updated_at?: string
        }
        Update: {
          role?: ProjectRole
          updated_at?: string
        }
      }
      tracks: {
        Row: {
          id: string
          project_id: string
          created_by: string
          name: string
          description: string | null
          type: TrackType
          color: string | null
          position: number
          latest_version_id: string | null
          created_at: string
          updated_at: string
          deleted_at: string | null
        }
        Insert: {
          id?: string
          project_id: string
          created_by: string
          name: string
          description?: string | null
          type?: TrackType
          color?: string | null
          position?: number
          latest_version_id?: string | null
          created_at?: string
          updated_at?: string
          deleted_at?: string | null
        }
        Update: {
          name?: string
          description?: string | null
          type?: TrackType
          color?: string | null
          position?: number
          latest_version_id?: string | null
          updated_at?: string
          deleted_at?: string | null
        }
      }
      track_versions: {
        Row: {
          id: string
          track_id: string
          uploaded_by: string
          version_number: number
          label: string | null
          notes: string | null
          status: VersionStatus
          duration_ms: number | null
          waveform_data: Json | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          track_id: string
          uploaded_by: string
          version_number: number
          label?: string | null
          notes?: string | null
          status?: VersionStatus
          duration_ms?: number | null
          waveform_data?: Json | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          label?: string | null
          notes?: string | null
          status?: VersionStatus
          duration_ms?: number | null
          waveform_data?: Json | null
          updated_at?: string
        }
      }
      file_assets: {
        Row: {
          id: string
          version_id: string
          storage_path: string
          file_name: string
          file_size: number
          mime_type: string
          checksum: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          version_id: string
          storage_path: string
          file_name: string
          file_size: number
          mime_type: string
          checksum?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          checksum?: string | null
          updated_at?: string
        }
      }
      comments: {
        Row: {
          id: string
          version_id: string
          author_id: string
          content: string
          timestamp_ms: number | null
          is_resolved: boolean
          parent_id: string | null
          created_at: string
          updated_at: string
          deleted_at: string | null
        }
        Insert: {
          id?: string
          version_id: string
          author_id: string
          content: string
          timestamp_ms?: number | null
          is_resolved?: boolean
          parent_id?: string | null
          created_at?: string
          updated_at?: string
          deleted_at?: string | null
        }
        Update: {
          content?: string
          is_resolved?: boolean
          updated_at?: string
          deleted_at?: string | null
        }
      }
      invitations: {
        Row: {
          id: string
          workspace_id: string
          invited_by: string
          email: string
          role: WorkspaceRole
          token: string
          status: InvitationStatus
          expires_at: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          workspace_id: string
          invited_by: string
          email: string
          role?: WorkspaceRole
          token?: string
          status?: InvitationStatus
          expires_at?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          status?: InvitationStatus
          updated_at?: string
        }
      }
      activity_logs: {
        Row: {
          id: string
          workspace_id: string
          project_id: string | null
          track_id: string | null
          actor_id: string
          action: string
          metadata: Json | null
          created_at: string
        }
        Insert: {
          id?: string
          workspace_id: string
          project_id?: string | null
          track_id?: string | null
          actor_id: string
          action: string
          metadata?: Json | null
          created_at?: string
        }
        Update: never
      }
    }
    Views: Record<string, never>
    Functions: {
      get_workspace_role: {
        Args: { w_id: string }
        Returns: WorkspaceRole | null
      }
      is_workspace_member: {
        Args: { w_id: string }
        Returns: boolean
      }
      can_edit_workspace: {
        Args: { w_id: string }
        Returns: boolean
      }
      is_project_member: {
        Args: { p_id: string }
        Returns: boolean
      }
    }
    Enums: {
      workspace_role: WorkspaceRole
      project_role: ProjectRole
      project_status: ProjectStatus
      track_type: TrackType
      version_status: VersionStatus
      invitation_status: InvitationStatus
    }
  }
}
