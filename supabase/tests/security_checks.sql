-- =============================================================================
-- Security checks: domain hook, profiles, roles, sign-in activity, stats,
-- realtime. Every check raises an exception on failure.
-- Runs in a transaction and rolls back, so it leaves no data behind.
--
-- Local Supabase:      psql "$DB_URL" -f supabase/tests/security_checks.sql
-- CI (plain Postgres): loads supabase/tests/supabase_stub.sql first (see ci.yml)
-- =============================================================================
\set ON_ERROR_STOP on
\set QUIET on
\pset tuples_only on
\pset format unaligned
begin;

create function pg_temp.check(ok boolean, label text) returns void language plpgsql as $$
begin
  if not coalesce(ok, false) then raise exception 'FAILED: %', label; end if;
  raise notice 'ok - %', label;
end $$;

-- 1. Before-user-created hook -------------------------------------------------
select pg_temp.check(public.hook_before_user_created('{"user":{"email":"example@gmail.com"}}') ? 'error',
  'hook rejects example@gmail.com');
select pg_temp.check(
  public.hook_before_user_created('{"user":{"email":"example@gmail.com"}}') #>> '{error,message}'
    = 'Access restricted. Please login using your official domain email.',
  'hook returns the exact required message');
select pg_temp.check(public.hook_before_user_created('{"user":{"email":"example@hbplus.fit"}}') = '{}'::jsonb,
  'hook allows example@hbplus.fit');
select pg_temp.check(public.hook_before_user_created('{"user":{"email":"Example@HBPLUS.fit"}}') = '{}'::jsonb,
  'hook is case-insensitive');
select pg_temp.check(public.hook_before_user_created('{"user":{"email":"a@evilhbplus.fit"}}') ? 'error',
  'hook rejects look-alike domain');
select pg_temp.check(public.hook_before_user_created('{"user":{"email":"a@mail.hbplus.fit"}}') ? 'error',
  'hook rejects unlisted subdomain');
select pg_temp.check(public.hook_before_user_created('{"user":{"email":"a@gmail.com@hbplus.fit"}}') ? 'error',
  'hook rejects malformed email');

-- 2. Profiles come from the auth user (what Google sends) ----------------------
insert into auth.users (id, email, raw_user_meta_data, raw_app_meta_data, email_confirmed_at) values
  ('00000000-0000-0000-0000-00000000000a', 'admin@hbplus.fit', '{"full_name":"Ada Admin"}', '{"provider":"google"}', now()),
  ('00000000-0000-0000-0000-00000000000b', 'user@hbplus.fit',
   '{"name":"Uma User","picture":"https://lh3.googleusercontent.com/u.png"}', '{"provider":"google"}', now()),
  ('00000000-0000-0000-0000-00000000000d', 'demo.user@hbplus.fit', '{}', '{"provider":"email"}', now()),
  -- a stranger signing up with someone else's address: never confirmed
  ('00000000-0000-0000-0000-00000000000e', 'ceo@hbplus.fit', '{"full_name":"Fake CEO"}', '{"provider":"email"}', null);
update public.profiles set role = 'admin' where email = 'admin@hbplus.fit';
update public.profiles set is_demo = true where email = 'demo.user@hbplus.fit';

select pg_temp.check((select count(*) from public.profiles) = 3, 'trigger creates one profile per confirmed user');
select pg_temp.check(not exists (select 1 from public.profiles where email = 'ceo@hbplus.fit'),
  'unconfirmed email sign-up gets no profile (not counted, not listed)');
update auth.users set email_confirmed_at = now() where email = 'ceo@hbplus.fit';
select pg_temp.check(exists (select 1 from public.profiles where email = 'ceo@hbplus.fit'),
  'confirming the email creates the profile');
delete from public.profiles where email = 'ceo@hbplus.fit';
select pg_temp.check(
  (select full_name = 'Uma User' and avatar_url like 'https://lh3.%' and provider = 'google' and role = 'user'
   from public.profiles where email = 'user@hbplus.fit'),
  'profile takes name, picture and provider from Google; role defaults to user');
select pg_temp.check((select full_name is null and provider = 'email' from public.profiles where email = 'demo.user@hbplus.fit'),
  'email account without a name gets an empty name');
select pg_temp.check((select count(*) from public.sign_in_events) = 0, 'creating a user is not a sign-in');

-- 3. Real sign-ins are recorded ---------------------------------------------------
update auth.users set last_sign_in_at = now() - interval '1 day' where email = 'user@hbplus.fit';
update auth.users set last_sign_in_at = now() where email = 'user@hbplus.fit';
update auth.users set last_sign_in_at = now() where email = 'admin@hbplus.fit';
update auth.users set raw_user_meta_data = raw_user_meta_data where email = 'admin@hbplus.fit'; -- not a sign-in

select pg_temp.check((select count(*) from public.sign_in_events) = 3, 'each sign-in writes one event (other updates do not)');
select pg_temp.check(
  (select sign_in_count = 2 and last_sign_in_at is not null from public.profiles where email = 'user@hbplus.fit'),
  'sign-in count and last sign-in are kept on the profile');
select pg_temp.check((select provider from public.sign_in_events order by id limit 1) = 'google',
  'event stores the provider');

-- 4. A normal user --------------------------------------------------------------
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000b","email":"user@hbplus.fit"}';

select pg_temp.check((select count(*) from public.profiles) = 1, 'user sees only their own profile');
select pg_temp.check((select count(*) from public.sign_in_events) = 2, 'user sees only their own sign-ins');

update public.profiles set full_name = 'Uma U.' where id = auth.uid();
select pg_temp.check((select full_name = 'Uma U.' from public.profiles where id = auth.uid()),
  'user can update their own name');

do $$ begin
  update public.profiles set full_name = repeat('x', 81) where id = auth.uid();
  raise exception 'FAILED: an 81-character name was accepted';
exception when check_violation then raise notice 'ok - name length is enforced by the database'; end $$;

do $$ begin
  update public.profiles set role = 'admin' where id = auth.uid();
  raise exception 'FAILED: user changed their own role';
exception when insufficient_privilege then raise notice 'ok - user cannot change their own role'; end $$;

do $$ begin
  update public.profiles set sign_in_count = 999 where id = auth.uid();
  raise exception 'FAILED: user changed their sign-in count';
exception when insufficient_privilege then raise notice 'ok - user cannot change counters or is_demo'; end $$;

do $$ begin
  insert into public.sign_in_events (user_id, provider) values (auth.uid(), 'google');
  raise exception 'FAILED: user wrote a sign-in event';
exception when insufficient_privilege then raise notice 'ok - user cannot fake sign-in events'; end $$;

do $$ begin
  perform public.set_user_role('00000000-0000-0000-0000-00000000000b', 'admin');
  raise exception 'FAILED: user called set_user_role';
exception when insufficient_privilege then raise notice 'ok - user cannot call set_user_role'; end $$;

do $$ begin
  perform 1 from public.allowed_domains;
  raise exception 'FAILED: user can read allowed_domains';
exception when insufficient_privilege then raise notice 'ok - user cannot read allowed_domains'; end $$;

do $$ begin
  perform public.hook_before_user_created('{}');
  raise exception 'FAILED: user can call the auth hook';
exception when insufficient_privilege then raise notice 'ok - user cannot call the auth hook'; end $$;

select pg_temp.check(
  (select (s ->> 'members')::int = 3 and (s ->> 'admins')::int = 1 and (s ->> 'active_today')::int = 2
          and (s ->> 'sign_ins_7d')::int = 3 and (s ->> 'sign_ins_prev_7d')::int = 0
          and jsonb_array_length(s -> 'daily') = 14
   from public.workspace_stats('Asia/Kolkata', 14) as s),
  'user gets team counts (no personal data) from workspace_stats');
select pg_temp.check((public.workspace_stats('Not/AZone', 3) ->> 'timezone') = 'UTC'
                     and jsonb_array_length(public.workspace_stats('Not/AZone', 3) -> 'daily') = 7,
  'workspace_stats falls back to UTC and clamps the day range');

-- 5. A token whose email is not on an allowed domain sees nothing -------------
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000b","email":"user@gmail.com"}';
select pg_temp.check((select count(*) from public.profiles) = 0 and (select count(*) from public.sign_in_events) = 0,
  'non-domain token reads no rows');
do $$ begin
  perform public.workspace_stats();
  raise exception 'FAILED: non-domain token read workspace stats';
exception when insufficient_privilege then raise notice 'ok - non-domain token cannot read stats'; end $$;

-- 6. An admin -------------------------------------------------------------------
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000a","email":"admin@hbplus.fit"}';
select pg_temp.check((select count(*) from public.profiles) = 3, 'admin sees all profiles');
select pg_temp.check((select count(*) from public.sign_in_events) = 3, 'admin sees all sign-ins');
select pg_temp.check((public.set_user_role('00000000-0000-0000-0000-00000000000b', 'admin')).role = 'admin',
  'admin can promote a user');

update public.profiles set full_name = 'Hacked' where email = 'user@hbplus.fit';
select pg_temp.check((select full_name from public.profiles where email = 'user@hbplus.fit') = 'Uma U.',
  'admin cannot edit someone else''s name');

do $$ begin
  perform public.set_user_role('00000000-0000-0000-0000-00000000000d', 'admin');
  raise exception 'FAILED: admin changed a demo account role';
exception when insufficient_privilege then raise notice 'ok - demo account roles are fixed'; end $$;

do $$ begin
  perform public.set_user_role('00000000-0000-0000-0000-00000000000a', 'user');
  raise exception 'FAILED: admin demoted themselves';
exception when insufficient_privilege then raise notice 'ok - admin cannot demote themselves'; end $$;

-- 7. Anonymous visitors ---------------------------------------------------------
reset role;
set local role anon;
do $$ begin
  perform 1 from public.profiles;
  raise exception 'FAILED: anon can read profiles';
exception when insufficient_privilege then raise notice 'ok - anon cannot read profiles'; end $$;
do $$ begin
  perform 1 from public.sign_in_events;
  raise exception 'FAILED: anon can read sign-ins';
exception when insufficient_privilege then raise notice 'ok - anon cannot read sign-ins'; end $$;
do $$ begin
  perform public.workspace_stats();
  raise exception 'FAILED: anon can read stats';
exception when insufficient_privilege then raise notice 'ok - anon cannot read stats'; end $$;

-- 8. Realtime (as the database owner) ---------------------------------------------
reset role;
select pg_temp.check(
  (select array_agg(tablename::text order by tablename) from pg_publication_tables
   where pubname = 'supabase_realtime' and schemaname = 'public') = array['profiles', 'sign_in_events'],
  'realtime streams profiles and sign_in_events');

rollback;
