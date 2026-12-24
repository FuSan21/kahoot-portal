-- One-row table for the hourly keep-alive schedule (Dokploy) to read with the publishable key.
-- anon has no access to the app's own tables, so this gives it a real table read without exposing data.
create table public.keep_alive (
  id smallint primary key default 1 check (id = 1)
);
insert into public.keep_alive default values;

alter table public.keep_alive enable row level security;
create policy "keep-alive row is public" on public.keep_alive
  for select to anon using (true);

revoke all on public.keep_alive from anon, authenticated;
grant select on public.keep_alive to anon;
