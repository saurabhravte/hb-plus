-- =============================================================================
-- Security checks: domain hook, RLS, roles, demo accounts, store data, realtime.
-- Every check raises an exception on failure. Runs in a transaction and rolls back.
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
select pg_temp.check(public.hook_before_user_created('{"user":{"email":"Example@HBPLUS.fit"}}') = '{}'::jsonb,
  'hook allows Example@HBPLUS.fit (case-insensitive)');
select pg_temp.check(public.hook_before_user_created('{"user":{"email":"a@evilhbplus.fit"}}') ? 'error',
  'hook rejects look-alike domain');
select pg_temp.check(public.hook_before_user_created('{"user":{"email":"a@mail.hbplus.fit"}}') ? 'error',
  'hook rejects unlisted subdomain');
select pg_temp.check(public.hook_before_user_created('{"user":{"email":"a@gmail.com@hbplus.fit"}}') ? 'error',
  'hook rejects malformed email');

-- 2. Profiles are created by trigger ------------------------------------------
insert into auth.users (id, email, raw_user_meta_data, last_sign_in_at) values
  ('00000000-0000-0000-0000-00000000000a', 'admin@hbplus.fit', '{"full_name":"Ada Admin"}', now()),
  ('00000000-0000-0000-0000-00000000000b', 'user@hbplus.fit', '{"name":"Uma User","picture":"https://x/p.png"}', now()),
  ('00000000-0000-0000-0000-00000000000d', 'demo.user@hbplus.fit', '{"full_name":"Demo User"}', now());
update public.profiles set role = 'admin' where email = 'admin@hbplus.fit';
update public.profiles set is_demo = true where email = 'demo.user@hbplus.fit';
select pg_temp.check((select count(*) from public.profiles where email like '%@hbplus.fit') = 3,
  'trigger creates a profile per user');

-- 3. A normal user --------------------------------------------------------------
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000b","email":"user@hbplus.fit"}';

select pg_temp.check((select count(*) from public.profiles) = 1, 'user sees only their own profile');
update public.profiles
set full_name = 'Uma U.', department_id = (select id from public.departments where name = 'Sales')
where id = auth.uid();
select pg_temp.check((select full_name = 'Uma U.' and department_id is not null from public.profiles where id = auth.uid()),
  'user can update their own name and department');

do $$ begin
  update public.profiles set full_name = repeat('x', 81) where id = auth.uid();
  raise exception 'FAILED: an 81-character name was accepted';
exception when check_violation then raise notice 'ok - name length is enforced by the database'; end $$;

do $$ begin
  update public.profiles set role = 'admin' where id = auth.uid();
  raise exception 'FAILED: user changed their own role';
exception when insufficient_privilege then raise notice 'ok - user cannot change their own role'; end $$;

do $$ begin
  update public.profiles set is_demo = true where id = auth.uid();
  raise exception 'FAILED: user changed is_demo';
exception when insufficient_privilege then raise notice 'ok - user cannot change is_demo'; end $$;

do $$ begin
  perform public.set_user_role('00000000-0000-0000-0000-00000000000b', 'admin');
  raise exception 'FAILED: user called set_user_role';
exception when insufficient_privilege then raise notice 'ok - user cannot call set_user_role'; end $$;

select pg_temp.check((select count(*) from public.order_details) >= 220, 'user reads orders through order_details');
select pg_temp.check((select count(*) from public.countries) = 10 and (select count(*) from public.departments) = 6,
  'user reads reference data');
select pg_temp.check((select count(*) from public.campaigns) = 4 and (select count(*) from public.integrations) = 6,
  'user reads workspace data');

update public.orders set status = 'refunded' where status = 'paid';
select pg_temp.check((select count(*) from public.orders where status = 'paid') > 0,
  'user cannot change order status (RLS filters the update to zero rows)');
update public.integrations set connected = true;
select pg_temp.check((select count(*) from public.integrations where connected) = 2,
  'user cannot connect integrations');

do $$ begin
  insert into public.orders (customer_id, product_id, quantity, unit_price) values (1, 1, 1, 1);
  raise exception 'FAILED: user inserted an order';
exception when insufficient_privilege then raise notice 'ok - user cannot insert orders'; end $$;

do $$ begin
  update public.orders set quantity = 99;
  raise exception 'FAILED: user changed an order quantity';
exception when insufficient_privilege then raise notice 'ok - only the status column is updatable'; end $$;

do $$ begin
  perform 1 from public.allowed_domains;
  raise exception 'FAILED: user can read allowed_domains';
exception when insufficient_privilege then raise notice 'ok - user cannot read allowed_domains'; end $$;

do $$ begin
  perform public.hook_before_user_created('{}');
  raise exception 'FAILED: user can call the auth hook';
exception when insufficient_privilege then raise notice 'ok - user cannot call the auth hook'; end $$;

do $$ begin
  perform public.simulate_store_activity();
  raise exception 'FAILED: user can run the simulation';
exception when insufficient_privilege then raise notice 'ok - user cannot run the simulation'; end $$;

-- 4. A token whose email is not on an allowed domain sees nothing -------------
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000b","email":"user@gmail.com"}';
select pg_temp.check(
  (select count(*) from public.profiles) = 0
  and (select count(*) from public.order_details) = 0
  and (select count(*) from public.customers) = 0
  and (select count(*) from public.campaigns) = 0
  and (select count(*) from public.countries) = 0,
  'non-domain token reads no rows anywhere');

-- 5. An admin -------------------------------------------------------------------
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000a","email":"admin@hbplus.fit"}';
select pg_temp.check((select count(*) from public.profiles) = 3, 'admin sees all profiles');
select pg_temp.check((public.set_user_role('00000000-0000-0000-0000-00000000000b', 'admin')).role = 'admin',
  'admin can promote a user');

update public.orders set status = 'refunded' where id = (select min(id) from public.orders);
select pg_temp.check((select status = 'refunded' from public.orders where id = (select min(id) from public.orders)),
  'admin can change an order status');
update public.integrations set connected = true where key = 'slack';
select pg_temp.check((select connected from public.integrations where key = 'slack'), 'admin can connect an integration');
update public.campaigns set status = 'paused' where name = 'Winter Living Sale';
select pg_temp.check((select status = 'paused' from public.campaigns where name = 'Winter Living Sale'),
  'admin can pause a campaign');

do $$ begin
  perform public.set_user_role('00000000-0000-0000-0000-00000000000d', 'admin');
  raise exception 'FAILED: admin changed a demo account role';
exception when insufficient_privilege then raise notice 'ok - demo account roles are fixed'; end $$;

do $$ begin
  perform public.set_user_role('00000000-0000-0000-0000-00000000000a', 'user');
  raise exception 'FAILED: admin demoted themselves';
exception when insufficient_privilege then raise notice 'ok - admin cannot demote themselves'; end $$;

-- 6. Anonymous visitors ---------------------------------------------------------
reset role;
set local role anon;
do $$ begin
  perform 1 from public.order_details;
  raise exception 'FAILED: anon can read orders';
exception when insufficient_privilege then raise notice 'ok - anon cannot read orders'; end $$;
do $$ begin
  perform 1 from public.profiles;
  raise exception 'FAILED: anon can read profiles';
exception when insufficient_privilege then raise notice 'ok - anon cannot read profiles'; end $$;

-- 7. Simulation and realtime (as the database owner) ---------------------------
reset role;
select pg_temp.check((select count(*) from public.orders) >= 220, 'demo store has history');
do $$
declare before_count bigint := (select count(*) from public.orders);
begin
  perform public.simulate_store_activity();
  if (select count(*) from public.orders) <> before_count + 1 then
    raise exception 'FAILED: simulation did not add one order';
  end if;
  raise notice 'ok - simulation adds a new order';
end $$;
select pg_temp.check(
  (select count(*) from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public') = 6,
  'realtime streams orders, customers, products, campaigns, integrations and profiles');

rollback;
