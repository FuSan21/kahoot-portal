-- Guest play (anonymous sign-ins). Guests carry the `authenticated` role, so every existing policy
-- applies to them. They may join and play, but not host games or create quizzes.
create function private.is_permanent_user()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from auth.users u
    where u.id = (select auth.uid()) and u.is_anonymous is false
  );
$$;
revoke all on function private.is_permanent_user() from public, anon;
grant execute on function private.is_permanent_user() to authenticated;

-- Restrictive: combined with AND, so no permissive policy can bypass them.
create policy "guests cannot create quizzes" on public.quiz_sets
  as restrictive for insert to authenticated
  with check ((select private.is_permanent_user()));
create policy "guests cannot host games" on public.games
  as restrictive for insert to authenticated
  with check ((select private.is_permanent_user()));

-- Name fallbacks: GitHub accounts may have no display name, and guests have no email.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (
    new.id,
    left(coalesce(
      nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
      nullif(trim(new.raw_user_meta_data ->> 'name'), ''),
      nullif(trim(new.raw_user_meta_data ->> 'user_name'), ''),
      nullif(split_part(new.email, '@', 1), ''),
      'Guest'
    ), 120),
    coalesce(new.raw_user_meta_data ->> 'avatar_url', new.raw_user_meta_data ->> 'picture')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;
