-- Backfill 2026-11-29: migracion aplicada en la base sin archivo en el repo.
-- supabase_migrations version 20261028195344 ('crear_tipos_comprobante'); SQL tomado de schema_migrations.statements.
-- NO volver a ejecutar: ya esta aplicada en dtup-petshop. Sirve solo como historial.

CREATE TABLE IF NOT EXISTS tipos_comprobante (
  id         serial PRIMARY KEY,
  nombre     text NOT NULL UNIQUE,
  movimiento text NOT NULL CHECK (movimiento IN ('debe', 'haber', 'neutral')),
  activo     boolean NOT NULL DEFAULT true,
  es_custom  boolean NOT NULL DEFAULT false
);

INSERT INTO tipos_comprobante (nombre, movimiento, es_custom) VALUES
  ('FACTURA_A',      'debe',    false),
  ('FACTURA_B',      'debe',    false),
  ('FACTURA_C',      'debe',    false),
  ('NOTA_CREDITO_A', 'haber',   false),
  ('NOTA_CREDITO_B', 'haber',   false),
  ('TRANSFERENCIA',  'haber',   false),
  ('REMITO',         'neutral', false),
  ('RECIBO',         'haber',   false)
ON CONFLICT (nombre) DO NOTHING;
