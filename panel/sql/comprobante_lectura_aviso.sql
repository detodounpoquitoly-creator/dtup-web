-- Ly 23/12: motivo por el que la lectura automática no pudo leer un borrador.
alter table public.comprobantes_compra add column if not exists lectura_aviso text;
