-- =============================================================================
-- Profiles only for confirmed accounts.
--
-- The public (publishable) key lets anyone call Supabase's email sign-up for
-- an @hbplus.fit address they don't own. Supabase creates the auth user right
-- away (unconfirmed), and it can't sign in until the email is confirmed. Until
-- now the profile was created at that moment, so a stranger could add fake
-- members to the team counts and the admin's Users page.
--
-- Now an email account gets its profile only once its email is confirmed.
-- Google accounts are confirmed by Google, and the demo accounts are created
-- confirmed by the script, so both still get their profile immediately.
-- =============================================================================

-- The profile row for one auth user (shared by both triggers below).
create or replace function public.create_profile_for(u auth.users)
returns void
language sql
security definer
set search_path = ''
as $$
  insert into public.profiles (id, email, full_name, avatar_url, provider, created_at)
  values (
    u.id,
    lower(u.email),
    public.profile_name_from(u.raw_user_meta_data),
    coalesce(u.raw_user_meta_data ->> 'avatar_url', u.raw_user_meta_data ->> 'picture'),
    coalesce(u.raw_app_meta_data ->> 'provider', 'email'),
    coalesce(u.created_at, now())
  )
  on conflict (id) do nothing;
$$;

revoke execute on function public.create_profile_for(auth.users) from public, anon, authenticated;

-- New user: create the profile now only if the email is already confirmed
-- (Google, demo script). Unconfirmed email sign-ups wait.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.email_confirmed_at is not null
     or coalesce(new.raw_app_meta_data ->> 'provider', 'email') <> 'email' then
    perform public.create_profile_for(new);
  end if;
  return new;
end;
$$;

-- Email confirmed later: create the profile then.
create or replace function public.handle_user_confirmed()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.create_profile_for(new);
  return new;
end;
$$;

create trigger on_auth_user_confirmed
  after update of email_confirmed_at on auth.users
  for each row
  when (old.email_confirmed_at is null and new.email_confirmed_at is not null)
  execute function public.handle_user_confirmed();

-- Remove profiles that were created for unconfirmed email sign-ups.
delete from public.profiles p
using auth.users u
where u.id = p.id
  and u.email_confirmed_at is null
  and coalesce(u.raw_app_meta_data ->> 'provider', 'email') = 'email'
  and not p.is_demo;
