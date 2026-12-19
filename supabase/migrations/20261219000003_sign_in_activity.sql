-- =============================================================================
-- Sign-in activity: one row per real sign-in, written by the database.
--
-- Supabase Auth updates auth.users.last_sign_in_at each time someone signs in
-- (not on token refresh). A trigger on that column records the event and keeps
-- the profile's counters in sync, so the dashboard shows real activity only.
-- =============================================================================

create table public.sign_in_events (
  id          bigint generated always as identity primary key,
  user_id     uuid not null references public.profiles (id) on delete cascade,
  provider    text not null,
  created_at  timestamptz not null default now()
);

create index sign_in_events_user_created_idx on public.sign_in_events (user_id, created_at desc);
create index sign_in_events_created_idx on public.sign_in_events (created_at desc);

alter table public.sign_in_events enable row level security;

-- Clients only read. Rows are written by the trigger below.
revoke all on public.sign_in_events from anon;
revoke insert, update, delete on public.sign_in_events from authenticated;
grant select on public.sign_in_events to authenticated;

create policy "sign_in_events: users read their own"
  on public.sign_in_events for select to authenticated
  using (user_id = (select auth.uid()) and public.current_user_has_allowed_email());

create policy "sign_in_events: admins read all"
  on public.sign_in_events for select to authenticated
  using (public.is_admin());

-- -----------------------------------------------------------------------------
-- On every sign-in: log it, bump the counter, refresh the Google picture.
-- -----------------------------------------------------------------------------
create or replace function public.handle_user_signed_in()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_provider text := coalesce(new.raw_app_meta_data ->> 'provider', 'email');
begin
  update public.profiles
  set last_sign_in_at = new.last_sign_in_at,
      sign_in_count = sign_in_count + 1,
      avatar_url = coalesce(
        new.raw_user_meta_data ->> 'avatar_url',
        new.raw_user_meta_data ->> 'picture',
        avatar_url
      )
  where id = new.id;

  if found then
    insert into public.sign_in_events (user_id, provider, created_at)
    values (new.id, v_provider, new.last_sign_in_at);
  end if;
  return new;
end;
$$;

create trigger on_auth_user_signed_in
  after update of last_sign_in_at on auth.users
  for each row
  when (new.last_sign_in_at is not null and new.last_sign_in_at is distinct from old.last_sign_in_at)
  execute function public.handle_user_signed_in();
