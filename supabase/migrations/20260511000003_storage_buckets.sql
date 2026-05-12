-- TrackHub Storage Buckets Setup

-- Audio files bucket (private)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'trackhub-audio',
  'trackhub-audio',
  false,
  2147483648, -- 2 GB
  ARRAY[
    'audio/wav', 'audio/x-wav',
    'audio/aiff', 'audio/x-aiff',
    'audio/mpeg', 'audio/mp3',
    'audio/flac', 'audio/x-flac',
    'audio/ogg',
    'audio/mp4', 'audio/x-m4a', 'audio/aac'
  ]
)
ON CONFLICT (id) DO NOTHING;

-- Assets bucket (covers, avatars)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'trackhub-assets',
  'trackhub-assets',
  false,
  10485760, -- 10 MB
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
ON CONFLICT (id) DO NOTHING;

-- Storage policies
-- Authenticated users can access audio files (app-level permission enforced via signed URL generation)
CREATE POLICY "audio_authenticated_select" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'trackhub-audio');

CREATE POLICY "audio_authenticated_insert" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'trackhub-audio');

CREATE POLICY "audio_authenticated_delete" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'trackhub-audio');

-- Assets storage policies
CREATE POLICY "assets_authenticated_select" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'trackhub-assets');

CREATE POLICY "assets_authenticated_insert" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'trackhub-assets');
