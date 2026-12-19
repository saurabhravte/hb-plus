-- =============================================================================
-- CI ONLY. A tiny stand-in for what a Supabase database already has
-- (roles, auth schema, auth.uid()/auth.jwt()), so the migrations and
-- security_checks.sql can run on plain Postgres. Never run this on Supabase.
-- =============================================================================
create role anon nologin;
create role authenticated nologin;
create role service_role nologin bypassrls;
create role supabase_auth_admin nologin;

-- Supabase grants these by default; the migrations must lock things down themselves.
grant usage on schema public to anon, authenticated, service_role;
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges in schema public grant all on functions to anon, authenticated, service_role;

create schema auth;
grant usage on schema auth to anon, authenticated, supabase_auth_admin;

create table auth.users (
  id                 uuid primary key default gen_random_uuid(),
  email              text,
  raw_user_meta_data jsonb default '{}'::jsonb,
  raw_app_meta_data  jsonb default '{}'::jsonb,
  created_at         timestamptz default now(),
  email_confirmed_at timestamptz,
  last_sign_in_at    timestamptz
);

create function auth.uid() returns uuid language sql stable as $$
  select nullif(current_setting('request.jwt.claims', true)::jsonb ->> 'sub', '')::uuid
$$;

create function auth.jwt() returns jsonb language sql stable as $$
  select coalesce(current_setting('request.jwt.claims', true)::jsonb, '{}'::jsonb)
$$;

grant execute on function auth.uid(), auth.jwt() to anon, authenticated;
create publication supabase_realtime; -- Supabase creates this; Realtime streams the tables added to it
