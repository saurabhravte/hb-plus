-- =============================================================================
-- Workspace stats for the dashboard: counts only, no personal data.
--
-- Every signed-in member sees the same team numbers (members, admins, activity
-- per day). Only admins can see who the members are (profiles RLS).
-- Days are counted in the caller's time zone, sent by the app.
-- =============================================================================

create or replace function public.workspace_stats(p_tz text default 'UTC', p_days integer default 14)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_tz    text := 'UTC';
  v_days  integer := least(greatest(coalesce(p_days, 14), 7), 60);
  v_today date;
  v_start timestamptz; -- midnight today, in the caller's time zone
  v_daily jsonb;
begin
  if not public.current_user_has_allowed_email() then
    raise exception 'Access restricted' using errcode = '42501';
  end if;

  if exists (select 1 from pg_catalog.pg_timezone_names where name = p_tz) then
    v_tz := p_tz;
  end if;
  v_today := (now() at time zone v_tz)::date;
  v_start := v_today::timestamp at time zone v_tz;

  select coalesce(jsonb_agg(jsonb_build_object('date', to_char(d.day, 'YYYY-MM-DD'), 'count', coalesce(c.n, 0))
                            order by d.day), '[]'::jsonb)
  into v_daily
  from generate_series(v_today - (v_days - 1), v_today, interval '1 day') as d(day)
  left join (
    select (e.created_at at time zone v_tz)::date as day, count(*)::int as n
    from public.sign_in_events e
    where e.created_at >= v_start - make_interval(days => v_days - 1)
    group by 1
  ) c on c.day = d.day::date;

  return jsonb_build_object(
    'members',          (select count(*) from public.profiles),
    'admins',           (select count(*) from public.profiles where role = 'admin'),
    'new_members_7d',   (select count(*) from public.profiles where created_at >= v_start - interval '6 days'),
    'active_today',     (select count(distinct user_id) from public.sign_in_events where created_at >= v_start),
    'sign_ins_today',   (select count(*) from public.sign_in_events where created_at >= v_start),
    'sign_ins_7d',      (select count(*) from public.sign_in_events where created_at >= v_start - interval '6 days'),
    'sign_ins_prev_7d', (select count(*) from public.sign_in_events
                          where created_at >= v_start - interval '13 days'
                            and created_at <  v_start - interval '6 days'),
    'daily',            v_daily,
    'timezone',         v_tz,
    'generated_at',     now()
  );
end;
$$;

revoke execute on function public.workspace_stats(text, integer) from public, anon;
grant execute on function public.workspace_stats(text, integer) to authenticated;
