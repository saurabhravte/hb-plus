-- =============================================================================
-- Domain restriction (server-side gate)
--
-- 1. public.allowed_domains     -> single source of truth for allowed domains
-- 2. public.is_allowed_email()  -> exact domain match, reused by RLS policies
-- 3. public.hook_before_user_created() -> Supabase Auth "Before User Created"
--    hook. Rejects the sign-up BEFORE the auth.users row is written, so a
--    gmail.com account is never created, whatever the client does.
-- =============================================================================

create table public.allowed_domains (
  domain     text primary key
             check (domain = lower(domain) and position('@' in domain) = 0),
  created_at timestamptz not null default now()
);

comment on table public.allowed_domains is
  'Email domains allowed to sign in. Managed with SQL only (no client access).';

-- RLS on, no policies, no grants: anon/authenticated users can neither read nor write it.
alter table public.allowed_domains enable row level security;
revoke all on public.allowed_domains from anon, authenticated;

insert into public.allowed_domains (domain)
values ('hbplus.fit')
on conflict (domain) do nothing;

-- -----------------------------------------------------------------------------
-- Exact match on the part after the single "@".
-- "user@evilhbplus.fit" and "user@mail.hbplus.fit" are rejected.
-- -----------------------------------------------------------------------------
create or replace function public.is_allowed_email(p_email text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    lower(trim(p_email)) ~ '^[^@[:space:]]+@[^@[:space:]]+$'
    and exists (
      select 1
      from public.allowed_domains d
      where d.domain = split_part(lower(trim(p_email)), '@', 2)
    ),
    false
  );
$$;

revoke execute on function public.is_allowed_email(text) from public, anon;
grant execute on function public.is_allowed_email(text) to authenticated, supabase_auth_admin;

-- -----------------------------------------------------------------------------
-- Auth hook: return {} to allow, or {"error": {...}} to reject the sign-up.
-- The message is shown to the user by the apps (it is passed back in the
-- OAuth redirect as error_description).
-- -----------------------------------------------------------------------------
create or replace function public.hook_before_user_created(event jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_email text := event -> 'user' ->> 'email';
begin
  if public.is_allowed_email(v_email) then
    return '{}'::jsonb;
  end if;

  return jsonb_build_object(
    'error', jsonb_build_object(
      'http_code', 403,
      'message', 'Access restricted. Please login using your official domain email.'
    )
  );
end;
$$;

-- Only the Supabase Auth server may call the hook.
grant usage on schema public to supabase_auth_admin;
grant execute on function public.hook_before_user_created(jsonb) to supabase_auth_admin;
revoke execute on function public.hook_before_user_created(jsonb) from public, anon, authenticated;

-- -----------------------------------------------------------------------------
-- Used by every RLS policy: is the signed-in caller's email on an allowed domain?
-- -----------------------------------------------------------------------------
create or replace function public.current_user_has_allowed_email()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.is_allowed_email((select auth.jwt()) ->> 'email');
$$;

revoke execute on function public.current_user_has_allowed_email() from public, anon;
grant execute on function public.current_user_has_allowed_email() to authenticated;
v