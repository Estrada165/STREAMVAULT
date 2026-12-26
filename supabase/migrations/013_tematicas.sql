-- ============================================================
-- STREAMVAULT · 013 · Temáticas festivas
-- ============================================================
-- El admin decide qué fiesta se ve (automática por fecha, forzada o apagada), aprueba fiestas
-- y cambia fechas: se guarda como JSON en settings.key = 'tematica' (todos pueden leerlo).
-- El proveedor la apaga para su panel y su tienda (providers.tematicas_on) y cada persona
-- (admin o distribuidor) la apaga solo para sí (users.tematicas_on).
-- También deja que cada persona borre sus propias notificaciones.
-- Se puede ejecutar más de una vez.

alter table public.providers add column if not exists tematicas_on boolean not null default true;
alter table public.users     add column if not exists tematicas_on boolean not null default true;

insert into public.settings (key, value)
values ('tematica', '{"modo":"auto","fechas":{},"aprobadas":{}}')
on conflict (key) do nothing;

-- ── Admin: guarda el ajuste validado ──
create or replace function public.sv_admin_set_tematica(p_valor jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_modo text := coalesce(p_valor->>'modo', 'auto');
  v_id text := p_valor->>'id';
  v_fechas jsonb := '{}'::jsonb;
  v_aprobadas jsonb := '{}'::jsonb;
  v_limpio jsonb;
  k text; v jsonb;
begin
  if public.get_user_role(auth.uid()) is distinct from 'admin' then
    raise exception 'Solo el administrador puede cambiar la temática';
  end if;
  if v_modo not in ('auto', 'forzada', 'apagada') then
    raise exception 'Modo no válido';
  end if;
  if v_modo = 'forzada' and (v_id is null or v_id !~ '^[a-z-]{2,30}$') then
    raise exception 'Falta la fiesta a forzar';
  end if;

  if jsonb_typeof(p_valor->'fechas') = 'object' then
    for k, v in select * from jsonb_each(p_valor->'fechas') loop
      if k ~ '^[a-z-]{2,30}$'
         and coalesce(v->>'desde', '') ~ '^(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$'
         and coalesce(v->>'hasta', '') ~ '^(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$' then
        v_fechas := v_fechas || jsonb_build_object(k, jsonb_build_object('desde', v->>'desde', 'hasta', v->>'hasta'));
      end if;
    end loop;
  end if;

  if jsonb_typeof(p_valor->'aprobadas') = 'object' then
    for k, v in select * from jsonb_each(p_valor->'aprobadas') loop
      if k ~ '^[a-z-]{2,30}$' and jsonb_typeof(v) = 'boolean' then
        v_aprobadas := v_aprobadas || jsonb_build_object(k, v);
      end if;
    end loop;
  end if;

  v_limpio := jsonb_build_object('modo', v_modo, 'fechas', v_fechas, 'aprobadas', v_aprobadas)
              || case when v_id is not null and v_id ~ '^[a-z-]{2,30}$' then jsonb_build_object('id', v_id) else '{}'::jsonb end;

  insert into public.settings (key, value, updated_at) values ('tematica', v_limpio::text, now())
  on conflict (key) do update set value = excluded.value, updated_at = now();
  return v_limpio;
end;
$$;

-- ── Proveedor: prende o apaga la temática en su panel y en su tienda ──
create or replace function public.sv_set_tematica_tienda(p_on boolean)
returns void
language sql
security definer
set search_path = public
as $$
  update public.providers set tematicas_on = coalesce(p_on, true) where user_id = auth.uid();
$$;

-- ── Cada persona: prende o apaga la temática solo para sí ──
create or replace function public.sv_set_tematica_propia(p_on boolean)
returns void
language sql
security definer
set search_path = public
as $$
  update public.users set tematicas_on = coalesce(p_on, true), updated_at = now() where id = auth.uid();
$$;

-- ── Notificaciones: cada persona puede borrar las suyas (botón "Borrar" y "Limpiar") ──
drop policy if exists "Users can delete own notifications" on public.notifications;
create policy "Users can delete own notifications" on public.notifications
  for delete using (user_id = auth.uid());

revoke all on function public.sv_admin_set_tematica(jsonb) from public, anon;
revoke all on function public.sv_set_tematica_tienda(boolean) from public, anon;
revoke all on function public.sv_set_tematica_propia(boolean) from public, anon;
grant execute on function public.sv_admin_set_tematica(jsonb) to authenticated;
grant execute on function public.sv_set_tematica_tienda(boolean) to authenticated;
grant execute on function public.sv_set_tematica_propia(boolean) to authenticated;

notify pgrst, 'reload schema';
