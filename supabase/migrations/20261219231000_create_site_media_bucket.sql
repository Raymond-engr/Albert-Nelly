-- ============================================================================
-- Storage: Create `site-media` Bucket and RLS Policies
-- ============================================================================
-- Used for:
--   - Selected work screenshots: work/<id>.<ext>   (app limit: 500 KB)
--   - Partner logos:             partners/<id>.<ext> (app limit: 5 MB)
--
-- Public bucket: direct public URLs (/storage/v1/object/public/site-media/...)
-- serve images to visitors without exposing unauthenticated bucket listing.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'site-media',
  'site-media',
  true,
  5242880, -- 5 MB (max across work & partner uploads)
  array[
    'image/svg+xml',
    'image/webp',
    'image/png',
    'image/jpeg',
    'image/gif',
    'image/avif',
    'image/x-icon',
    'image/vnd.microsoft.icon',
    'image/bmp'
  ]
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Staff can inspect media metadata (public file reads bypass RLS via public = true)
drop policy if exists "site-media staff read" on storage.objects;
create policy "site-media staff read" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'site-media'
    and public.has_role(array['owner', 'finance', 'sales', 'content']::public.staff_role[])
  );

-- Only owner and content staff can upload/replace/delete assets under work/ and partners/
drop policy if exists "site-media content insert" on storage.objects;
create policy "site-media content insert" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'site-media'
    and (storage.foldername(name))[1] in ('work', 'partners')
    and public.has_role(array['owner', 'content']::public.staff_role[])
  );

drop policy if exists "site-media content update" on storage.objects;
create policy "site-media content update" on storage.objects
  for update to authenticated
  using (
    bucket_id = 'site-media'
    and (storage.foldername(name))[1] in ('work', 'partners')
    and public.has_role(array['owner', 'content']::public.staff_role[])
  )
  with check (
    bucket_id = 'site-media'
    and (storage.foldername(name))[1] in ('work', 'partners')
    and public.has_role(array['owner', 'content']::public.staff_role[])
  );

drop policy if exists "site-media content delete" on storage.objects;
create policy "site-media content delete" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'site-media'
    and (storage.foldername(name))[1] in ('work', 'partners')
    and public.has_role(array['owner', 'content']::public.staff_role[])
  );
