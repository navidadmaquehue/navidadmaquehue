-- ============================================================================
-- La Ruta del Trineo · Maquehue (Padre Las Casas)
-- Migración inicial a Supabase (PostgreSQL + Auth + RLS + Realtime)
-- ============================================================================

-- 1. TABLA DE PERFILES Y ROLES
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'volunteer' check (role in ('volunteer', 'admin')),
  team_name text not null default '' check (char_length(team_name) <= 40),
  created_at timestamptz not null default now()
);

-- 2. TABLA DE MISIONES (27 casitas ilustrativas; Maquehue 1: 01-14, Maquehue 2: 15-27)
create table if not exists public.missions (
  house smallint primary key check (house between 1 and 27),
  team text not null check (char_length(team) between 1 and 40),
  owner_id uuid not null references auth.users(id) on delete cascade,
  lit boolean not null default false,
  stamp bigint not null,
  updated_at timestamptz not null default now()
);

create index if not exists idx_missions_stamp on public.missions (stamp);
create index if not exists idx_missions_owner on public.missions (owner_id);

-- 3. TABLA PRIVADA DE FAMILIAS (contactos y direcciones protegidos por RLS)
create table if not exists public.families (
  house smallint primary key check (house between 1 and 27),
  name text not null check (char_length(name) between 1 and 80),
  address text not null check (char_length(address) between 1 and 200),
  phone text not null check (phone ~ '^56[2-9][0-9]{8}$'),
  version uuid not null default gen_random_uuid(),
  updated_at timestamptz not null default now()
);

-- 4. FUNCIÓN AUXILIAR PARA VERIFICAR ROL ADMIN SIN RECURSIÓN RLS
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

-- 5. TRIGGER: CREAR PERFIL DE VOLUNTARIO AL REGISTRARSE UN USUARIO
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, role, team_name)
  values (
    new.id,
    'volunteer',
    left(coalesce(new.raw_user_meta_data ->> 'team_name', ''), 40)
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 6. TRIGGER: IMPEDIR QUE UN VOLUNTARIO SE AUTO-PROMUEVA A ADMIN
create or replace function public.protect_profile_role()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role <> old.role and not public.is_admin() and auth.role() <> 'service_role' then
    raise exception 'Solo un administrador puede cambiar el rol de un perfil.';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_protect_profile_role on public.profiles;
create trigger trg_protect_profile_role
  before update on public.profiles
  for each row execute procedure public.protect_profile_role();

-- 7. ACTIVAR ROW LEVEL SECURITY (RLS) EN TODAS LAS TABLAS
alter table public.profiles enable row level security;
alter table public.missions enable row level security;
alter table public.families enable row level security;

-- ---- POLÍTICAS: public.profiles ----
drop policy if exists "profiles_select_self_or_admin" on public.profiles;
create policy "profiles_select_self_or_admin"
  on public.profiles for select
  to authenticated
  using (id = auth.uid() or public.is_admin());

drop policy if exists "profiles_update_self_or_admin" on public.profiles;
create policy "profiles_update_self_or_admin"
  on public.profiles for update
  to authenticated
  using (id = auth.uid() or public.is_admin())
  with check (id = auth.uid() or public.is_admin());

-- ---- POLÍTICAS: public.missions ----
-- El mapa puede leer el estado general de las 27 casitas (y recibir Realtime)
drop policy if exists "missions_select_public" on public.missions;
create policy "missions_select_public"
  on public.missions for select
  to anon, authenticated
  using (true);

-- Un voluntario autenticado puede tomar una casita disponible para sí mismo
drop policy if exists "missions_insert_own" on public.missions;
create policy "missions_insert_own"
  on public.missions for insert
  to authenticated
  with check (owner_id = auth.uid() and lit = false);

-- Solo el dueño puede marcar su misión como entregada (lit = true)
drop policy if exists "missions_update_deliver_own" on public.missions;
create policy "missions_update_deliver_own"
  on public.missions for update
  to authenticated
  using (owner_id = auth.uid() and lit = false)
  with check (owner_id = auth.uid() and lit = true);

-- El dueño puede liberar su casita si aún no está entregada; Admin puede liberar cualquiera
drop policy if exists "missions_delete_own_or_admin" on public.missions;
create policy "missions_delete_own_or_admin"
  on public.missions for delete
  to authenticated
  using ((owner_id = auth.uid() and lit = false) or public.is_admin());

-- ---- POLÍTICAS: public.families (DATOS PRIVADOS) ----
-- Opción A (estricta, igual a la edición local): solo Admin consulta y edita fichas familiares.
drop policy if exists "families_admin_all" on public.families;
create policy "families_admin_all"
  on public.families for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Opción B (opcional — descomenta solo si deseas que un voluntario vea la ficha
-- únicamente de la casita que tiene asignada actualmente):
-- create policy "families_select_assigned_volunteer"
--   on public.families for select
--   to authenticated
--   using (
--     exists (
--       select 1 from public.missions m
--       where m.house = families.house
--         and m.owner_id = auth.uid()
--     )
--   );

-- 8. REALTIME: SOLO SOBRE public.missions (NUNCA SOBRE public.families)
do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'missions'
  ) then
    alter publication supabase_realtime add table public.missions;
  end if;
end $$;
