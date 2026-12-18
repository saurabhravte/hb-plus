-- =============================================================================
-- Profiles + Admin/User roles + Row Level Security
--
-- - Every new auth user gets a row in public.profiles (role = 'user').
-- - Users read only their own profile; admins read all profiles.
-- - Every policy also re-checks the email domain (defence in depth).
-- - Users may update only full_name and department_id. `role` and `is_demo`
--   cannot be changed by a client; admins change roles via set_user_role().
-- =============================================================================

create type public.app_role as enum ('admin', 'user');

create table public.profiles (
  id              uuid primary key references auth.users (id) on delete cascade,
  email           text not null unique,
  full_name       text check (char_length(full_name) between 2 and 80),
  avatar_url      text,
  department_id   smallint references public.departments (id) on delete set null,
  role            public.app_role not null default 'user',
  is_demo         boolean not null default false,
  created_at      timestamptz not null default now(),
  last_sign_in_at timestamptz
);

comment on column public.profiles.is_demo is 'Demo accounts for reviewers. Their role cannot be changed from the app.';

alter table public.profiles enable row level security;

-- -----------------------------------------------------------------------------
-- Triggers: create the profile on sign-up, keep sign-in time and avatar in sync.
-- -----------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_name text := left(coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'), 80);
begin
  insert into public.profiles (id, email, full_name, avatar_url, last_sign_in_at)
  values (
    new.id,
    lower(new.email),
    case when char_length(v_name) >= 2 then v_name end,
    coalesce(new.raw_user_meta_data ->> 'avatar_url', new.raw_user_meta_data ->> 'picture'),
    new.last_sign_in_at
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.handle_user_signed_in()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.profiles
  set last_sign_in_at = new.last_sign_in_at,
      avatar_url = coalesce(new.raw_user_meta_data ->> 'avatar_url', new.raw_user_meta_data ->> 'picture', avatar_url)
  where id = new.id;
  return new;
end;
$$;

create trigger on_auth_user_signed_in
  after update of last_sign_in_at on auth.users
  for each row
  when (new.last_sign_in_at is distinct from old.last_sign_in_at)
  execute function public.handle_user_signed_in();

-- -----------------------------------------------------------------------------
-- is_admin(): SECURITY DEFINER avoids recursive RLS on profiles.
-- -----------------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role = 'admin'
  ) and public.current_user_has_allowed_email();
$$;

revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- -----------------------------------------------------------------------------
-- Privileges, then policies.
-- -----------------------------------------------------------------------------
revoke all on public.profiles from anon;
revoke insert, update, delete on public.profiles from authenticated;
grant select on public.profiles to authenticated;
grant update (full_name, department_id) on public.profiles to authenticated; -- NOT role / is_demo

create policy "profiles: users read their own row"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()) and public.current_user_has_allowed_email());

create policy "profiles: admins read all rows"
  on public.profiles for select to authenticated
  using (public.is_admin());

create policy "profiles: users update their own row"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()) and public.current_user_has_allowed_email())
  with check (id = (select auth.uid()));

-- -----------------------------------------------------------------------------
-- Admin-only RPC to change a user's role.
-- -----------------------------------------------------------------------------
create or replace function public.set_user_role(target_user uuid, new_role public.app_role)
returns public.profiles
language plpgsql
security definer
set search_path = ''
as $$
declare
  target public.profiles;
  result public.profiles;
begin
  if not public.is_admin() then
    raise exception 'Only admins can change roles' using errcode = '42501';
  end if;

  select * into target from public.profiles where id = target_user;
  if target.id is null then
    raise exception 'User not found' using errcode = 'P0002';
  end if;
  if target.is_demo then
    raise exception 'Demo account roles are fixed' using errcode = '42501';
  end if;
  if target_user = (select auth.uid()) and new_role <> 'admin' then
    raise exception 'Admins cannot remove their own admin role' using errcode = '42501';
  end if;

  update public.profiles set role = new_role where id = target_user returning * into result;
  return result;
end;
$$;

revoke execute on function public.set_user_role(uuid, public.app_role) from public, anon;
grant execute on function public.set_user_role(uuid, public.app_role) to authenticated;
