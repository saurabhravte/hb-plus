-- =============================================================================
-- Store data behind the dashboard: customers, products, orders
-- + order_details view (what the apps read)
--
-- - Readable by allowed-domain users only.
-- - Admins may change an order's status (nothing else). Users are read-only.
-- =============================================================================

create type public.order_status as enum ('pending', 'paid', 'refunded');

create table public.customers (
  id           bigint generated always as identity primary key,
  name         text not null,
  email        text not null unique,
  country_code char(2) not null references public.countries (code),
  created_at   timestamptz not null default now()
);

create table public.products (
  id         bigint generated always as identity primary key,
  name       text not null unique,
  price      numeric(10, 2) not null check (price >= 0),
  created_at timestamptz not null default now()
);

create sequence public.order_reference_seq start 4731;

create table public.orders (
  id          bigint generated always as identity primary key,
  reference   text not null unique default ('#' || lpad(nextval('public.order_reference_seq')::text, 5, '0')),
  customer_id bigint not null references public.customers (id) on delete cascade,
  product_id  bigint not null references public.products (id),
  quantity    integer not null check (quantity > 0),
  unit_price  numeric(10, 2) not null check (unit_price >= 0),
  total       numeric(12, 2) generated always as (quantity * unit_price) stored,
  status      public.order_status not null default 'pending',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index orders_created_at_idx on public.orders (created_at desc);
create index orders_customer_idx on public.orders (customer_id);

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger orders_touch_updated_at
  before update on public.orders
  for each row execute function public.touch_updated_at();

alter table public.customers enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;

revoke all on public.customers, public.products, public.orders from anon;
revoke insert, update, delete on public.customers, public.products, public.orders from authenticated;
grant select on public.customers, public.products, public.orders to authenticated;
grant update (status) on public.orders to authenticated; -- RLS limits this to admins

create policy "customers: allowed-domain users can read"
  on public.customers for select to authenticated
  using (public.current_user_has_allowed_email());

create policy "products: allowed-domain users can read"
  on public.products for select to authenticated
  using (public.current_user_has_allowed_email());

create policy "orders: allowed-domain users can read"
  on public.orders for select to authenticated
  using (public.current_user_has_allowed_email());

create policy "orders: admins update status"
  on public.orders for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- -----------------------------------------------------------------------------
-- One flat row per order for the apps. security_invoker = the caller's RLS applies.
-- -----------------------------------------------------------------------------
create view public.order_details
with (security_invoker = true) as
select
  o.id,
  o.reference,
  o.status,
  o.quantity,
  o.unit_price,
  o.total,
  o.created_at,
  o.updated_at,
  c.id           as customer_id,
  c.name         as customer_name,
  c.email        as customer_email,
  c.country_code as country,
  p.id           as product_id,
  p.name         as product
from public.orders o
join public.customers c on c.id = o.customer_id
join public.products p on p.id = o.product_id;

revoke all on public.order_details from anon;
grant select on public.order_details to authenticated;
