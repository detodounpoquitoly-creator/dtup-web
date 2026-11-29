-- Backfill 2026-11-29: migracion aplicada en la base sin archivo en el repo.
-- supabase_migrations version 20261011070842 ('crear_confirmaciones'); SQL tomado de schema_migrations.statements.
-- NO volver a ejecutar: ya esta aplicada en dtup-petshop. Sirve solo como historial.

create table if not exists public.confirmaciones (
  id_confirmacion serial primary key,
  tipo text not null check (tipo in ('ASIGNAR_PRODUCTO','ALTA_PRODUCTO','REACTIVAR_PRODUCTO','CAMBIO_PRECIO','CONFIRMAR_COSTO','ALTA_PROVEEDOR','FUNCION_DOCUMENTO','LECTURA_DUDOSA','DOCUMENTO_FALTANTE','FUENTE_PRODUCTO','REGLA','CARGA_COMPROBANTE')),
  referencia text not null,
  propuesta text not null,
  detalle jsonb not null default '{}'::jsonb,
  estado text not null default 'pendiente' check (estado in ('pendiente','aprobada','rechazada','aplicada')),
  respuesta text,
  fecha_creacion timestamp not null default now(),
  fecha_decision timestamp
);
alter table public.confirmaciones enable row level security;
insert into public.confirmaciones (tipo, referencia, propuesta, detalle, estado) values
('ASIGNAR_PRODUCTO','Raymundo 0002-00050502 - EUKANUBA ADULTO SMALL 15 KG','1102 Eukanuba Pequeña - Adulto 15Kgrs','{"id_producto":1102,"costo_neto":69273.20,"cantidad":1}','pendiente'),
('ASIGNAR_PRODUCTO','Raymundo 0002-00050502 - EUKANUBA PUPPY SMALL BITES 15K','1103 Eukanuba Pequeños - Cachorro 15Kgrs','{"id_producto":1103,"costo_neto":71054.32,"cantidad":1}','pendiente'),
('REACTIVAR_PRODUCTO','Dab 00002-00071603 - Complete Gato Control Peso/Castrado 7,5kg','Reactivar 1038 Vital Complet Castrados Gato 7,5Kgrs (hoy INACTIVO) con costo neto 35474.14','{"id_producto":1038,"costo_neto":35474.14,"margen":55}','pendiente'),
('FUNCION_DOCUMENTO','Documento X 0101-00244202 (escaneo 0011-11) total 55750.48','Enviar a Revisión; definir si es remito o registro de movimiento','{"total":55750.48,"items_detectados":"pipetas PulMax y Spinogen"}','pendiente'),
('LECTURA_DUDOSA','Reino DM factura A 24/09 (escaneo 0011-12) total 26368.15','Pedir nueva foto o carga manual de ítems','{"motivo":"cantidades y precios no cuadran"}','pendiente'),
('DOCUMENTO_FALTANTE','Nestlé 0388-00399353 hoja 1 de 2','Subir hoja 1 para cargar la factura completa','{"proveedor_id":20,"subtotal_esperado":681410.43}','pendiente'),
('CONFIRMAR_COSTO','Nestlé 0388-00399353 - EXCELLENT Gatito 7,5kg (1033)','Costo 45728.14 asumiendo 1 bolsa; confirmar cantidad','{"id_producto":1033,"costo_neto":45728.14,"supuesto":"1 unidad"}','pendiente'),
('CAMBIO_PRECIO','Excellent Kitten 7.5kg (1033)','Bajar precio público de 89500 a 70900 (margen 55% ALIMENTOS x1)','{"id_producto":1033,"actual":89500,"propuesto":70900}','pendiente'),
('CAMBIO_PRECIO','Tea Collar Gatos (717)','Actualizar precio público de 14400 a 10700 (margen 55%)','{"id_producto":717,"actual":14400,"propuesto":10700}','pendiente'),
('CAMBIO_PRECIO','Tea Collar Chicos Y Medianos (683)','Actualizar precio público de 15500 a 10200 (margen 55%)','{"id_producto":683,"actual":15500,"propuesto":10200}','pendiente'),
('CAMBIO_PRECIO','Basken doble 20x4 (1235)','Fijar precio público 2700 (margen 55% ARTÍCULOS); producto oculto en web','{"id_producto":1235,"propuesto":2700}','pendiente'),
('CAMBIO_PRECIO','Fancy Feast Petit Filet Salmón 85g (1236)','Fijar precio público 1200 (margen 35% ALIMENTOS sin presentación)','{"id_producto":1236,"propuesto":1200,"margen":35}','pendiente'),
('FUENTE_PRODUCTO','Basken doble 20x4 (1235)','Asignar fuente balros.com.ar','{"id_producto":1235,"fuente_url":"https://balros.com.ar/"}','pendiente'),
('CARGA_COMPROBANTE','Raymundo 0002-00050502 (escaneo 0011-18)','Cargar factura de 169796.29 una vez confirmadas las asignaciones','{"escaneo":"1Jnaj-blO2aXbdsXf-Xg5iNeGGEkv2zNF"}','pendiente'),
('CARGA_COMPROBANTE','Dab 00002-00071603 (escaneo 0011-17)','Cargar factura de 128771.12 una vez confirmado el 1038','{"escaneo":"1U1sJUMZOs4rdWB_z38Fmj15z96nFYP0t"}','pendiente'),
('CARGA_COMPROBANTE','Balros 0002-00129337 (escaneo 0011-23)','Cargado como comprobante 4','{"id_comprobante":4}','aplicada'),
('CARGA_COMPROBANTE','Balros 0002-00129554 (escaneo 0011-08)','Cargado como comprobante 5 con ajuste de 3,20','{"id_comprobante":5}','aplicada'),
('CARGA_COMPROBANTE','Pago Balros operación 182657472752','Registrado como movimiento 5','{"id_movimiento_cc":5}','aplicada'),
('REGLA','Tolerancia de diferencias','0,1% del total, mínimo 1 peso','{}','aprobada'),
('REGLA','Alias automático','Tras la primera asignación, el nombre del proveedor se resuelve solo','{}','aprobada'),
('REGLA','Duplicado','Duplicado solo si ya está cargado en nuestra base, no por marca del proveedor','{}','aprobada'),
('REGLA','Ajuste de redondeo','Diferencias chicas se ajustan en la línea de menor importe','{}','aprobada'),
('REGLA','Carga por lote','Un error en un comprobante no frena el resto del lote','{}','aprobada'),
('REGLA','Producto sin fuente','Al cargar un comprobante sin fuente en el producto, guardar la web del proveedor','{}','pendiente');
