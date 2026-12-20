-- Uploaded media is intended for public display. Only administrators can write it.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('avyan-media','avyan-media',true,104857600,
  array['image/jpeg','image/png','image/webp','video/mp4','video/webm'])
on conflict(id) do nothing;
create policy "Admin uploads property media" on storage.objects for insert to authenticated
  with check (bucket_id = 'avyan-media' and public.is_avyan_admin());
create policy "Admin reads property media" on storage.objects for select to authenticated
  using (bucket_id = 'avyan-media' and public.is_avyan_admin());
create policy "Admin updates property media" on storage.objects for update to authenticated
  using (bucket_id = 'avyan-media' and public.is_avyan_admin())
  with check (bucket_id = 'avyan-media' and public.is_avyan_admin());
create policy "Admin removes property media" on storage.objects for delete to authenticated
  using (bucket_id = 'avyan-media' and public.is_avyan_admin());
