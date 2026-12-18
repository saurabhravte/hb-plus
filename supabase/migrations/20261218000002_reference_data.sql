-- =============================================================================
-- Reference data the apps read instead of hard-coding:
--   countries    name + map position for the customer-geography map
--   departments  the "Team" choices on a profile
-- Readable by allowed-domain users only. Managed with SQL / the dashboard.
-- =============================================================================

create table public.countries (
  code char(2) primary key check (code = upper(code)),
  name text not null,
  lat  numeric(6, 3) not null check (lat between -90 and 90),
  lon  numeric(6, 3) not null check (lon between -180 and 180)
);

create table public.departments (
  id         smallint generated always as identity primary key,
  name       text not null unique check (char_length(name) between 2 and 40),
  sort_order smallint not null default 0
);

alter table public.countries enable row level security;
alter table public.departments enable row level security;

revoke all on public.countries, public.departments from anon;
revoke insert, update, delete on public.countries, public.departments from authenticated;
grant select on public.countries, public.departments to authenticated;

create policy "countries: allowed-domain users can read"
  on public.countries for select to authenticated
  using (public.current_user_has_allowed_email());

create policy "departments: allowed-domain users can read"
  on public.departments for select to authenticated
  using (public.current_user_has_allowed_email());

insert into public.countries (code, name, lat, lon) values
  ('IN', 'India', 21, 78),
  ('US', 'United States', 39, -98),
  ('GB', 'United Kingdom', 54, -2),
  ('DE', 'Germany', 51, 10),
  ('DK', 'Denmark', 56, 10),
  ('AE', 'United Arab Emirates', 24, 54),
  ('SG', 'Singapore', 1.3, 103.8),
  ('AU', 'Australia', -25, 134),
  ('CA', 'Canada', 56, -106),
  ('BR', 'Brazil', -10, -52);

insert into public.departments (name, sort_order) values
  ('Operations', 1),
  ('Marketing', 2),
  ('Sales', 3),
  ('Finance', 4),
  ('Support', 5),
  ('Engineering', 6);
