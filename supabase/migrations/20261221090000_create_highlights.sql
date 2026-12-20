-- ============================================================================
-- Highlights: photos of partners and the team in the Albert Nelly hoodie, and
-- screenshots of WhatsApp chats from finished deals. Shown on the root page
-- between "Tell us what you're building" and the footer. The section stays
-- hidden until at least one published row exists.
-- Run this once per environment (see docs/CONTROL_ROOM_HANDOVER.md, "Highlights").
-- ============================================================================

create table if not exists public.highlight_items (
  id uuid primary key default gen_random_uuid(),
  position int not null,
  kind text not null default 'photo' check (kind in ('photo', 'chat')),
  image_path text not null,
  width int not null check (width between 1 and 20000),
  height int not null check (height between 1 and 20000),
  caption text not null default '',
  alt text not null default '',
  published boolean not null default true,
  updated_at timestamptz not null default now()
);

drop trigger if exists highlight_items_touch on public.highlight_items;
create trigger highlight_items_touch before update on public.highlight_items
  for each row execute function public.touch_updated_at();

alter table public.highlight_items enable row level security;

drop policy if exists "highlights staff read" on public.highlight_items;
create policy "highlights staff read" on public.highlight_items for select to authenticated
  using (public.has_role(array['owner', 'finance', 'sales', 'content']::public.staff_role[]));

drop policy if exists "highlights public read" on public.highlight_items;
create policy "highlights public read" on public.highlight_items for select to anon
  using (published = true);

drop policy if exists "highlights write" on public.highlight_items;
create policy "highlights write" on public.highlight_items for all to authenticated
  using (public.has_role(array['owner', 'content']::public.staff_role[]))
  with check (public.has_role(array['owner', 'content']::public.staff_role[]));

grant all on table public.highlight_items to service_role;
grant all on table public.highlight_items to authenticated;
grant select on table public.highlight_items to anon;

-- ----------------------------------------------------------------------------
-- Storage: Highlights images live in site-media/highlights/<id>.<ext>.
-- Camera photos are larger than screenshots, so the bucket limit rises from 5 MB
-- to 15 MB. The app still enforces 12 MB per Highlights image, 500 KB per Work
-- screenshot and 5 MB per partner logo.
-- ----------------------------------------------------------------------------
update storage.buckets set file_size_limit = 15728640 where id = 'site-media';

drop policy if exists "site-media content insert" on storage.objects;
create policy "site-media content insert" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'site-media'
    and (storage.foldername(name))[1] in ('work', 'partners', 'highlights')
    and public.has_role(array['owner', 'content']::public.staff_role[])
  );

drop policy if exists "site-media content update" on storage.objects;
create policy "site-media content update" on storage.objects
  for update to authenticated
  using (
    bucket_id = 'site-media'
    and (storage.foldername(name))[1] in ('work', 'partners', 'highlights')
    and public.has_role(array['owner', 'content']::public.staff_role[])
  )
  with check (
    bucket_id = 'site-media'
    and (storage.foldername(name))[1] in ('work', 'partners', 'highlights')
    and public.has_role(array['owner', 'content']::public.staff_role[])
  );

drop policy if exists "site-media content delete" on storage.objects;
create policy "site-media content delete" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'site-media'
    and (storage.foldername(name))[1] in ('work', 'partners', 'highlights')
    and public.has_role(array['owner', 'content']::public.staff_role[])
  );
