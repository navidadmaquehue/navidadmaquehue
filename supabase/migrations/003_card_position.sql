-- ============================================================================
-- Navidad Barrio Maquehue · Posición personalizada de Casitas de Bendición
-- Ejecutar en Supabase → SQL Editor
-- ============================================================================

alter table public.cards
  add column if not exists pos_x smallint check (pos_x between 340 and 860),
  add column if not exists pos_y smallint check (pos_y between 20 and 430);

grant update on public.cards to anon, authenticated;

drop policy if exists "cards_update_position_public" on public.cards;
create policy "cards_update_position_public"
  on public.cards for update
  to anon, authenticated
  using (true)
  with check (
    pos_x between 340 and 860
    and pos_y between 20 and 430
  );

notify pgrst, 'reload schema';
