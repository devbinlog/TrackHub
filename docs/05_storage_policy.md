# TrackHub — Storage Policy

## Storage Architecture

All audio files are stored in private Supabase Storage buckets.
No file is ever publicly accessible.
All access is via time-limited signed URLs (15 minutes by default).

## Bucket Structure

```
bucket: trackhub-audio (private)
  workspaces/
    {workspaceId}/
      projects/
        {projectId}/
          tracks/
            {trackId}/
              versions/
                {versionId}/
                  {fileName}

bucket: trackhub-assets (private)
  workspaces/
    {workspaceId}/
      covers/
        {projectId}/
          {fileName}
      avatars/
        {userId}/
          {fileName}
```

## File Naming

Audio files retain their original filename but are stored under the version path.
If filename conflicts exist within a version folder (should not happen — one file per version), append a timestamp.

Recommended pattern:
```
{originalBasename}_{versionNumber}{ext}
```
Example: `rough_mix_v3.wav`

## Supported Audio Formats

- WAV (priority format for professional use)
- AIFF
- MP3
- FLAC
- OGG
- M4A/AAC
- STEM (if DAW-exported)

Maximum file size: 2 GB (Supabase Storage limit)

## Upload Rules

1. NEVER overwrite an existing file at a path
2. Every upload creates a new `track_version` record
3. Every upload creates a new `file_asset` record
4. Upload path is generated before upload begins
5. If upload fails, version record is marked `failed` and file_asset is deleted
6. Duplicate detection via SHA-256 checksum stored in `file_assets.checksum`

## Signed URL Policy

- Expiry: 900 seconds (15 minutes)
- Generated server-side only (via Server Action or Route Handler)
- Permission check happens BEFORE URL generation:
  1. Verify user is authenticated
  2. Verify user is project member
  3. If project is private, verify explicit membership
  4. Only then generate signed URL

## Storage RLS Policies

```sql
-- trackhub-audio bucket
-- SELECT (download): workspace members with project access
-- INSERT (upload): workspace editors+
-- DELETE: workspace admins+ (soft delete preferred at app level)
```

Since Supabase Storage policies work on paths, the workspace/project hierarchy in the path allows scoped policies:

```sql
CREATE POLICY "audio_select" ON storage.objects FOR SELECT
  USING (
    bucket_id = 'trackhub-audio' AND
    auth.role() = 'authenticated'
    -- Application-level validation happens in the signed URL generation function
    -- This policy ensures only authenticated users can even attempt access
  );

CREATE POLICY "audio_insert" ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'trackhub-audio' AND
    auth.role() = 'authenticated'
    -- Path validation happens in the upload server action
  );
```

Note: Full path-based RLS for storage is enforced at the application layer (Server Actions/Route Handlers) rather than at the storage policy layer, because extracting workspace/project IDs from the path in SQL policies is complex. The signed URL generation function is the security enforcement point.

## Signed URL Generation (Server Action)

```typescript
async function generateSignedUrl(versionId: string): Promise<string> {
  const user = await requireAuth();

  // Validate access
  const { data: version } = await supabase
    .from('track_versions')
    .select('file_assets(storage_path), tracks(project_id)')
    .eq('id', versionId)
    .single();

  if (!version) throw new Error('Not found');

  const projectId = version.tracks.project_id;
  await requireProjectAccess(user.id, projectId);

  // Generate signed URL
  const { data } = await supabase.storage
    .from('trackhub-audio')
    .createSignedUrl(version.file_assets.storage_path, 900);

  return data.signedUrl;
}
```

## Cleanup Policy

- Failed uploads: file_asset deleted, storage file cleaned up by cron
- Soft-deleted versions: storage files retained for 30 days, then purged
- No immediate hard deletes of audio files through any user action
