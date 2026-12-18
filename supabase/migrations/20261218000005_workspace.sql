-- =============================================================================
-- Workspace data: campaigns and integrations
-- Readable by allowed-domain users; admins can change a campaign's status and
-- connect / disconnect an integration.
-- =============================================================================

create type public.campaign_status as enum ('active', 'paused', 'scheduled', 'draft');

create table public.campaigns (
  id          bigint generated always as identity primary key,
  name        text not null,
  channel     text not null,
  status      public.campaign_status not null default 'draft',
  audience    integer not null default 0 check (audience >= 0),
  conversions integer not null default 0 check (conversions >= 0),
  starts_on   date not null,
  updated_at  timestamptz not null default now()
);

create table public.integrations (
  key         text primary key,
  name        text not null,
  description text not null,
  connected   boolean not null default false,
  updated_at  timestamptz not null default now()
);

create trigger campaigns_touch_updated_at
  before update on public.campaigns
  for each row execute function public.touch_updated_at();

create trigger integrations_touch_updated_at
  before update on public.integrations
  for each row execute function public.touch_updated_at();

alter table public.campaigns enable row level security;
alter table public.integrations enable row level security;

revoke all on public.campaigns, public.integrations from anon;
revoke insert, update, delete on public.campaigns, public.integrations from authenticated;
grant select on public.campaigns, public.integrations to authenticated;
grant update (status) on public.campaigns to authenticated;      -- RLS limits to admins
grant update (connected) on public.integrations to authenticated; -- RLS limits to admins

create policy "campaigns: allowed-domain users can read"
  on public.campaigns for select to authenticated
  using (public.current_user_has_allowed_email());

create policy "campaigns: admins update status"
  on public.campaigns for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "integrations: allowed-domain users can read"
  on public.integrations for select to authenticated
  using (public.current_user_has_allowed_email());

create policy "integrations: admins connect or disconnect"
  on public.integrations for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
