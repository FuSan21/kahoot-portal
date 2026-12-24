-- The quiz image policies called storage.foldername(name) inside a subquery on quiz_sets, where the
-- unqualified "name" resolves to quiz_sets.name (the quiz title), not the object's path. Uploads by the
-- owner were rejected, and a quiz titled "<its own id>/..." gave its owner access to every quiz image.
drop policy "quiz owner uploads images" on storage.objects;
drop policy "quiz owner manages images" on storage.objects;

-- quiz_images/<quiz_id>/<file>. One policy covers select, insert, update and delete, all needed for upserts.
create policy "quiz owner manages images" on storage.objects
  for all to authenticated
  using (
    bucket_id = 'quiz_images'
    and exists (
      select 1 from public.quiz_sets q
      where q.id::text = (storage.foldername(objects.name))[1] and q.created_by = (select auth.uid())
    )
  )
  with check (
    bucket_id = 'quiz_images'
    and exists (
      select 1 from public.quiz_sets q
      where q.id::text = (storage.foldername(objects.name))[1] and q.created_by = (select auth.uid())
    )
  );
