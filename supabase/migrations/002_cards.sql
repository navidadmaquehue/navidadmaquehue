-- ============================================================================
-- Navidad Barrio Maquehue · Tarjetas de Navidad y Chat en Vivo
-- Ejecutar en Supabase → SQL Editor
-- ============================================================================

create table if not exists public.cards (
  id uuid primary key default gen_random_uuid(),
  sender text not null check (char_length(sender) between 1 and 50),
  recipient text not null default 'Todo Barrio Maquehue' check (char_length(recipient) between 1 and 50),
  message text not null check (char_length(message) between 1 and 280),
  theme text not null default 'star' check (theme in ('star', 'tree', 'gift', 'sleigh')),
  stamp bigint not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_cards_stamp on public.cards (stamp desc);

alter table public.cards enable row level security;

-- Cualquier visitante del barrio puede leer las tarjetas en vivo
drop policy if exists "cards_select_public" on public.cards;
create policy "cards_select_public"
  on public.cards for select
  to anon, authenticated
  using (true);

-- Cualquier persona/familia del barrio puede enviar una tarjeta navideña
drop policy if exists "cards_insert_public" on public.cards;
create policy "cards_insert_public"
  on public.cards for insert
  to anon, authenticated
  with check (
    char_length(trim(sender)) between 1 and 50
    and char_length(trim(recipient)) between 1 and 50
    and char_length(trim(message)) between 1 and 280
    and theme in ('star', 'tree', 'gift', 'sleigh')
  );

-- Solo administradores pueden moderar/eliminar tarjetas
drop policy if exists "cards_delete_admin" on public.cards;
create policy "cards_delete_admin"
  on public.cards for delete
  to authenticated
  using (public.is_admin());

-- Activar actualización en tiempo real (Realtime) para el chat de tarjetas
do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'cards'
  ) then
    alter publication supabase_realtime add table public.cards;
  end if;
end $$;
