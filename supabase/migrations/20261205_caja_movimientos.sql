-- Mostrador · calculadora rápida y caja del día (pedido de Ly, 2026-12-05).
-- Montos sueltos (ventas sin elegir productos) y egresos (envío, fibrón...) que se anotan desde /panel/mostrador.
-- No descuentan stock: la venta con productos sigue siendo crear_venta.
-- Correr en el SQL Editor de Supabase (dtup-petshop). Es idempotente.

create table if not exists public.caja_movimientos (
  id             bigint generated always as identity primary key,
  fecha          timestamptz not null default now(),
  monto          numeric(14,2) not null check (monto <> 0),          -- negativo = egreso
  id_medio       integer references public.medios_pago(id_medio),
  nota           text check (char_length(nota) <= 200),
  detalle        text check (char_length(detalle) <= 500),           -- la cuenta de la calculadora (+5000*2 +7500 ...)
  usuario        uuid not null default auth.uid(),
  usuario_nombre text,
  anulado        boolean not null default false,
  anulado_por    uuid,
  anulado_at     timestamptz
);
create index if not exists caja_movimientos_fecha_idx on public.caja_movimientos (fecha desc);

alter table public.caja_movimientos enable row level security;

-- Anota quien tiene el permiso de ventas, siempre a su nombre y sin anular.
drop policy if exists caja_mov_ins on public.caja_movimientos;
create policy caja_mov_ins on public.caja_movimientos for insert to authenticated
  with check (public.tiene_permiso('ventas') and usuario = auth.uid() and anulado = false);

-- Ver la lista directo desde la base: solo administradores. El vendedor la ve con el PIN,
-- que la web verifica en el servidor (lee con la clave de servicio).
drop policy if exists caja_mov_sel on public.caja_movimientos;
create policy caja_mov_sel on public.caja_movimientos for select to authenticated
  using (public.es_admin());
-- Sin políticas de update/delete: anular lo hace el servidor después de validar el PIN.

-- PIN de la caja: una sola fila, solo el hash (scrypt). Sin políticas: nadie la lee desde el navegador.
create table if not exists public.caja_pin (
  id              smallint primary key default 1 check (id = 1),
  hash            text not null,
  actualizado_at  timestamptz not null default now(),
  actualizado_por uuid
);
alter table public.caja_pin enable row level security;

notify pgrst, 'reload schema';
