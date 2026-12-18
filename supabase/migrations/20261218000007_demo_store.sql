-- =============================================================================
-- Demo store: starting data + a "live" simulation.
--
-- - Customers, products, campaigns and integrations to start with.
-- - 220 orders spread over the last 90 days.
-- - simulate_store_activity(): adds a new order, settles an older pending one
--   and trims orders older than 120 days. pg_cron runs it every 2 minutes, so
--   the dashboard changes while you watch (Realtime pushes every change).
-- Remove this migration (and the cron job) for a real store.
-- =============================================================================

insert into public.customers (name, email, country_code) values
  ('Jacob Turner', 'jacob.turner@example.com', 'US'),
  ('Chris Evans', 'chris.evans@example.com', 'GB'),
  ('Philip Carter', 'philip.carter@example.com', 'DE'),
  ('Aarav Sharma', 'aarav.sharma@example.com', 'IN'),
  ('Mette Larsen', 'mette.larsen@example.com', 'DK'),
  ('Layla Haddad', 'layla.haddad@example.com', 'AE'),
  ('Wei Lin', 'wei.lin@example.com', 'SG'),
  ('Olivia Brown', 'olivia.brown@example.com', 'AU'),
  ('Priya Nair', 'priya.nair@example.com', 'IN'),
  ('Lucas Martin', 'lucas.martin@example.com', 'CA'),
  ('Ana Souza', 'ana.souza@example.com', 'BR'),
  ('Rohan Mehta', 'rohan.mehta@example.com', 'IN'),
  ('Emma Wilson', 'emma.wilson@example.com', 'US'),
  ('Jonas Becker', 'jonas.becker@example.com', 'DE'),
  ('Sofia Rossi', 'sofia.rossi@example.com', 'GB'),
  ('Kabir Singh', 'kabir.singh@example.com', 'IN');

insert into public.products (name, price) values
  ('Ottoman Pouf', 180), ('Coffee Table', 420), ('Storage Cabinet', 650), ('Oak Dining Chair', 210),
  ('Linen Sofa', 1850), ('Floor Lamp', 140), ('Wool Rug', 520), ('Bookshelf', 380),
  ('Side Table', 160), ('Bed Frame', 1200);

insert into public.campaigns (name, channel, status, audience, conversions, starts_on) values
  ('Winter Living Sale', 'Email', 'active', 18400, 772, current_date - 17),
  ('New Year Refresh', 'Instagram', 'scheduled', 25200, 0, current_date + 15),
  ('Loyalty Members Week', 'SMS', 'active', 6100, 409, current_date - 8),
  ('Spring Outdoor Preview', 'Email', 'draft', 0, 0, current_date + 75);

insert into public.integrations (key, name, description, connected) values
  ('google', 'Google Workspace', 'Single sign-on for company accounts.', true),
  ('supabase', 'Supabase', 'Database, auth, realtime and row-level security.', true),
  ('slack', 'Slack', 'Post new orders to a channel.', false),
  ('stripe', 'Stripe', 'Sync payments and refunds.', false),
  ('shopify', 'Shopify', 'Import products and inventory.', false),
  ('mailchimp', 'Mailchimp', 'Send campaign audiences.', false);

-- 220 historical orders: denser towards today, older ones settled.
do $$ begin perform setseed(0.42); end $$; -- same demo data on every fresh project

insert into public.orders (customer_id, product_id, quantity, unit_price, status, created_at)
select
  c.id,
  p.id,
  1 + floor(random() * 3)::int,
  p.price,
  case
    when s.age_hours < 30 and random() < 0.6 then 'pending'::public.order_status
    when random() < 0.06 then 'refunded'::public.order_status
    else 'paid'::public.order_status
  end,
  now() - make_interval(hours => s.age_hours)
from (
  select g, floor(power(random(), 1.6) * 90 * 24)::int as age_hours
  from generate_series(1, 220) as g
) s
cross join lateral (select id from public.customers order by random() + s.g * 0 limit 1) c
cross join lateral (select id, price from public.products order by random() + s.g * 0 limit 1) p
order by s.age_hours desc;

-- -----------------------------------------------------------------------------
-- Live simulation
-- -----------------------------------------------------------------------------
create or replace function public.simulate_store_activity()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_customer bigint;
  v_product  record;
begin
  select id into v_customer from public.customers order by random() limit 1;
  select id, price into v_product from public.products order by random() limit 1;
  if v_customer is null or v_product.id is null then
    return;
  end if;

  insert into public.orders (customer_id, product_id, quantity, unit_price, status)
  values (v_customer, v_product.id, 1 + floor(random() * 3)::int, v_product.price, 'pending');

  update public.orders
  set status = case when random() < 0.92 then 'paid'::public.order_status else 'refunded'::public.order_status end
  where id = (
    select id from public.orders
    where status = 'pending' and created_at < now() - interval '15 minutes'
    order by created_at
    limit 1
  );

  delete from public.orders where created_at < now() - interval '120 days';
end;
$$;

revoke execute on function public.simulate_store_activity() from public, anon, authenticated;

-- Schedule it where pg_cron exists (Supabase). Plain Postgres (CI) skips this.
do $$
begin
  if exists (select 1 from pg_available_extensions where name = 'pg_cron') then
    create extension if not exists pg_cron with schema pg_catalog;
    perform cron.schedule('hbplus-simulate-store', '*/2 * * * *', 'select public.simulate_store_activity()');
  else
    raise notice 'pg_cron is not available: live order simulation is disabled';
  end if;
end;
$$;
