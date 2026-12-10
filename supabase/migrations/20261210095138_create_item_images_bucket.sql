/*
# Create item-images storage bucket

1. Storage
- Creates a public bucket named `item-images` for lost/found item photos.
2. Security
- Public read (anyone can view item photos via their public URL).
- Authenticated users can upload files only into a folder named after their own
  user id, and can update/delete only their own files. Path enforcement happens
  in storage policies below.
*/

INSERT INTO storage.buckets (id, name, public)
VALUES ('item-images', 'item-images', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "item_images_public_read" ON storage.objects;
CREATE POLICY "item_images_public_read"
ON storage.objects FOR SELECT
TO anon, authenticated
USING (bucket_id = 'item-images');

DROP POLICY IF EXISTS "item_images_user_upload" ON storage.objects;
CREATE POLICY "item_images_user_upload"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'item-images'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

DROP POLICY IF EXISTS "item_images_user_update" ON storage.objects;
CREATE POLICY "item_images_user_update"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'item-images'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

DROP POLICY IF EXISTS "item_images_user_delete" ON storage.objects;
CREATE POLICY "item_images_user_delete"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'item-images'
  AND (storage.foldername(name))[1] = auth.uid()::text
);
