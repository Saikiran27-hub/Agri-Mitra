DROP POLICY IF EXISTS "Avatar images are publicly accessible" ON storage.objects;
CREATE POLICY "Users can list their own avatar files"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'avatars'
  AND auth.uid()::text = (storage.foldername(name))[1]
  AND storage.allow_any_operation(ARRAY[
    'storage.object.list',
    'storage.object.list_v2',
    'storage.object.upload'
  ])
);