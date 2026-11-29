-- Esquema public del proyecto Supabase dmnqrjuhqeranentmnsb (dtup-petshop).
-- Regenerado el 2026-11-29 desde la base real via Supabase MCP (pg_catalog):
--   tablas con columnas, defaults y constraints; vistas con pg_get_viewdef;
--   funciones con pg_get_functiondef; indices de pg_indexes.
-- NO incluye: politicas RLS, grants ni triggers (estan en supabase/migrations y en la base misma).
-- Referencia de solo lectura. NO es una migracion: no ejecutar.
-- tests/apoyo.mts valida columnas y parametros de funciones contra este archivo: mantenerlo al dia.
CREATE TABLE public.acciones_item (
  nombre text NOT NULL,
  creado_en timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT acciones_item_pkey PRIMARY KEY (nombre)
);

CREATE TABLE public.ajustes_saldo_proveedor (
  id_proveedor integer NOT NULL,
  importe_confirmado numeric NOT NULL,
  confirmado_por text,
  confirmado_en timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT ajustes_saldo_proveedor_id_proveedor_fkey FOREIGN KEY (id_proveedor) REFERENCES proveedores(id_proveedor),
  CONSTRAINT ajustes_saldo_proveedor_pkey PRIMARY KEY (id_proveedor)
);

CREATE TABLE public.ajustes_stock (
  id_ajuste integer DEFAULT nextval('ajustes_stock_id_ajuste_seq'::regclass) NOT NULL,
  id_producto integer NOT NULL,
  id_movimiento integer NOT NULL,
  tipo_ajuste character varying(30) NOT NULL,
  cantidad_ajustada numeric(10,2) NOT NULL,
  stock_anterior numeric(10,2) NOT NULL,
  stock_resultante numeric(10,2) NOT NULL,
  motivo text NOT NULL,
  usuario_responsable character varying(150) NOT NULL,
  fecha_registro timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
  CONSTRAINT ajustes_stock_id_movimiento_fkey FOREIGN KEY (id_movimiento) REFERENCES movimientos_stock(id_movimiento),
  CONSTRAINT ajustes_stock_id_producto_fkey FOREIGN KEY (id_producto) REFERENCES productos(id_producto),
  CONSTRAINT ajustes_stock_pkey PRIMARY KEY (id_ajuste)
);

CREATE TABLE public.alertas_stock (
  id_alerta integer DEFAULT nextval('alertas_stock_id_alerta_seq'::regclass) NOT NULL,
  id_producto integer NOT NULL,
  stock_minimo numeric(10,2) DEFAULT 0.00 NOT NULL,
  notificar_email boolean DEFAULT false NOT NULL,
  activa boolean DEFAULT true NOT NULL,
  fecha_actualizacion timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
  CONSTRAINT alertas_stock_id_producto_fkey FOREIGN KEY (id_producto) REFERENCES productos(id_producto),
  CONSTRAINT alertas_stock_id_producto_key UNIQUE (id_producto),
  CONSTRAINT alertas_stock_pkey PRIMARY KEY (id_alerta)
);

CREATE TABLE public.alias_producto_proveedor (
  id_alias integer DEFAULT nextval('alias_producto_proveedor_id_alias_seq'::regclass) NOT NULL,
  id_proveedor integer NOT NULL,
  descripcion_original text NOT NULL,
  id_producto integer NOT NULL,
  usuario_responsable text DEFAULT 'Ly'::text NOT NULL,
  fecha_creacion timestamp without time zone DEFAULT now() NOT NULL,
  CONSTRAINT alias_producto_proveedor_id_producto_fkey FOREIGN KEY (id_producto) REFERENCES productos(id_producto),
  CONSTRAINT alias_producto_proveedor_id_proveedor_fkey FOREIGN KEY (id_proveedor) REFERENCES proveedores(id_proveedor),
  CONSTRAINT alias_producto_proveedor_pkey PRIMARY KEY (id_alias),
  CONSTRAINT alias_proveedor_descripcion_unica UNIQUE (id_proveedor, descripcion_original)
);

CREATE TABLE public.archivos_procesados (
  id_archivo_drive text NOT NULL,
  nombre text NOT NULL,
  tipo_documento text NOT NULL,
  numero_comprobante text,
  fecha_documento date,
  estado text NOT NULL,
  id_proveedor integer,
  id_comprobante integer,
  id_movimiento_cc integer,
  fecha_registro timestamp without time zone DEFAULT now() NOT NULL,
  confianza numeric,
  manuscrito boolean DEFAULT false NOT NULL,
  CONSTRAINT archivos_procesados_estado_check CHECK ((estado = ANY (ARRAY['pendiente'::text, 'revision'::text, 'procesado'::text, 'impactado'::text]))),
  CONSTRAINT archivos_procesados_pkey PRIMARY KEY (id_archivo_drive),
  CONSTRAINT archivos_procesados_tipo_documento_check CHECK ((tipo_documento = ANY (ARRAY['factura'::text, 'pago'::text, 'remito'::text, 'no_valido'::text, 'otro'::text, 'lista'::text, 'recibo'::text])))
);

CREATE TABLE public.archivos_procesados_nuevo (
  id_archivo_drive text NOT NULL,
  nombre text NOT NULL,
  tipo_documento text NOT NULL,
  numero_comprobante text,
  fecha_documento date,
  estado text NOT NULL,
  id_proveedor integer,
  id_comprobante integer,
  id_movimiento_cc integer,
  fecha_registro timestamp without time zone DEFAULT now() NOT NULL,
  CONSTRAINT archivos_procesados_nuevo_estado_check CHECK ((estado = ANY (ARRAY['pendiente'::text, 'revision'::text, 'procesado'::text]))),
  CONSTRAINT archivos_procesados_nuevo_pkey PRIMARY KEY (id_archivo_drive),
  CONSTRAINT archivos_procesados_nuevo_tipo_check CHECK ((tipo_documento = ANY (ARRAY['factura'::text, 'pago'::text, 'remito'::text, 'no_valido'::text, 'otro'::text])))
);

CREATE TABLE public.asistente_comandos (
  id bigint DEFAULT nextval('asistente_comandos_id_seq'::regclass) NOT NULL,
  frase text NOT NULL,
  frase_norm text NOT NULL,
  accion text,
  parametros jsonb DEFAULT '{}'::jsonb NOT NULL,
  estado text DEFAULT 'pendiente'::text NOT NULL,
  creado_por uuid DEFAULT auth.uid(),
  aprobado_por uuid,
  aprobado_at timestamp with time zone,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  accion_tipo text,
  imagen_path text,
  CONSTRAINT asistente_comandos_accion_tipo_chk CHECK (((accion_tipo IS NULL) OR (accion_tipo = ANY (ARRAY['confirmar_stock'::text, 'descontar_stock'::text, 'agregar_stock'::text, 'cambiar_costo'::text, 'cambiar_retencion'::text, 'cambiar_percepcion'::text, 'cambiar_iva'::text, 'poner_oferta'::text])))),
  CONSTRAINT asistente_comandos_estado_check CHECK ((estado = ANY (ARRAY['pendiente'::text, 'aprobado'::text, 'rechazado'::text]))),
  CONSTRAINT asistente_comandos_frase_norm_key UNIQUE (frase_norm),
  CONSTRAINT asistente_comandos_pkey PRIMARY KEY (id)
);

CREATE TABLE public.asistente_fallos (
  id bigint DEFAULT nextval('asistente_fallos_id_seq'::regclass) NOT NULL,
  frase text NOT NULL,
  motivo text NOT NULL,
  id_comando bigint,
  id_usuario uuid DEFAULT auth.uid(),
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT asistente_fallos_id_comando_fkey FOREIGN KEY (id_comando) REFERENCES asistente_comandos(id) ON DELETE SET NULL,
  CONSTRAINT asistente_fallos_pkey PRIMARY KEY (id)
);

CREATE TABLE public.asistente_instrucciones (
  id bigint DEFAULT nextval('asistente_instrucciones_id_seq'::regclass) NOT NULL,
  titulo text NOT NULL,
  texto text NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  imagen_path text,
  CONSTRAINT asistente_instrucciones_pkey PRIMARY KEY (id)
);

CREATE TABLE public.asistente_registro (
  id bigint DEFAULT nextval('asistente_registro_id_seq'::regclass) NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  id_usuario uuid DEFAULT auth.uid(),
  tipo text NOT NULL,
  entrada text NOT NULL,
  resultado text NOT NULL,
  id_producto integer,
  CONSTRAINT asistente_registro_pkey PRIMARY KEY (id),
  CONSTRAINT asistente_registro_tipo_check CHECK ((tipo = ANY (ARRAY['voz'::text, 'escaneo'::text])))
);

CREATE TABLE public.asistente_tareas (
  id bigint DEFAULT nextval('asistente_tareas_id_seq'::regclass) NOT NULL,
  descripcion text NOT NULL,
  estado text DEFAULT 'pendiente'::text NOT NULL,
  id_comando bigint,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT asistente_tareas_estado_check CHECK ((estado = ANY (ARRAY['pendiente'::text, 'hecha'::text]))),
  CONSTRAINT asistente_tareas_id_comando_fkey FOREIGN KEY (id_comando) REFERENCES asistente_comandos(id) ON DELETE SET NULL,
  CONSTRAINT asistente_tareas_pkey PRIMARY KEY (id)
);

CREATE TABLE public.auditoria (
  id_auditoria integer DEFAULT nextval('auditoria_id_auditoria_seq'::regclass) NOT NULL,
  modulo character varying(50) NOT NULL,
  accion character varying(50) NOT NULL,
  descripcion text NOT NULL,
  usuario_responsable character varying(150) NOT NULL,
  datos_anteriores jsonb,
  datos_nuevos jsonb,
  fecha_registro timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
  CONSTRAINT auditoria_pkey PRIMARY KEY (id_auditoria)
);

CREATE TABLE public.avisos (
  id_aviso bigint DEFAULT nextval('avisos_id_aviso_seq'::regclass) NOT NULL,
  tipo character varying(50) NOT NULL,
  descripcion text,
  id_comprobante bigint,
  usuario character varying(255),
  fecha_creacion timestamp without time zone DEFAULT now(),
  estado character varying(20) DEFAULT 'ACTIVO'::character varying,
  CONSTRAINT avisos_id_comprobante_fkey FOREIGN KEY (id_comprobante) REFERENCES comprobantes_compra(id_comprobante),
  CONSTRAINT avisos_pkey PRIMARY KEY (id_aviso)
);

CREATE TABLE public.backup_ventas_prueba_20261029 (
  id_venta integer,
  id_usuario uuid,
  items jsonb,
  total numeric(10,2),
  estado text,
  medio_pago integer,
  canal text,
  numero_rastreo text,
  direccion text,
  notas text,
  created_at timestamp with time zone,
  updated_at timestamp with time zone
);

CREATE TABLE public.catalogos_envio (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  lista text NOT NULL,
  titulo text,
  texto text,
  etiqueta text,
  creado_por text,
  creado_en timestamp with time zone DEFAULT now() NOT NULL,
  vence_en timestamp with time zone DEFAULT (now() + '24:00:00'::interval) NOT NULL,
  device_id text,
  abierto_en timestamp with time zone,
  pedidos integer DEFAULT 0 NOT NULL,
  CONSTRAINT catalogos_envio_lista_check CHECK ((lista = ANY (ARRAY['publico'::text, 'reventa'::text]))),
  CONSTRAINT catalogos_envio_pkey PRIMARY KEY (id)
);

CREATE TABLE public.clientes (
  id_cliente integer DEFAULT nextval('clientes_id_cliente_seq'::regclass) NOT NULL,
  nombre character varying(200) NOT NULL,
  telefono character varying(30),
  email character varying(150),
  cuit_dni character varying(20),
  condicion_iva character varying(30) DEFAULT 'CONSUMIDOR_FINAL'::character varying NOT NULL,
  estado character varying(20) DEFAULT 'ACTIVO'::character varying NOT NULL,
  fecha_creacion timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
  user_id uuid,
  CONSTRAINT clientes_pkey PRIMARY KEY (id_cliente),
  CONSTRAINT clientes_user_id_fkey FOREIGN KEY (user_id) REFERENCES perfiles(id),
  CONSTRAINT clientes_user_id_key UNIQUE (user_id)
);

CREATE TABLE public.codigos_referido (
  user_id uuid NOT NULL,
  codigo text NOT NULL,
  creado_en timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT codigos_referido_codigo_key UNIQUE (codigo),
  CONSTRAINT codigos_referido_pkey PRIMARY KEY (user_id),
  CONSTRAINT codigos_referido_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE
);

CREATE TABLE public.comprobantes_compra (
  id_comprobante integer DEFAULT nextval('comprobantes_compra_id_comprobante_seq'::regclass) NOT NULL,
  id_proveedor integer NOT NULL,
  tipo_comprobante character varying(20) NOT NULL,
  numero_comprobante character varying(30) NOT NULL,
  fecha_comprobante date NOT NULL,
  subtotal numeric(14,2) DEFAULT 0.00 NOT NULL,
  total_iva numeric(14,2) DEFAULT 0.00 NOT NULL,
  total_percepciones numeric(14,2) DEFAULT 0.00 NOT NULL,
  total_comprobante numeric(14,2) DEFAULT 0.00 NOT NULL,
  estado character varying(20) DEFAULT 'CARGADO'::character varying NOT NULL,
  usuario_responsable character varying(150) NOT NULL,
  fecha_registro timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
  nota_revision text,
  aprobado_por text,
  fecha_aprobacion timestamp without time zone,
  imputa_cta_cte boolean DEFAULT true NOT NULL,
  imputa_stock boolean DEFAULT true NOT NULL,
  cta_cte_aplicada_at timestamp with time zone,
  id_archivo_drive text,
  conciliacion jsonb,
  retenciones numeric(10,2) DEFAULT 0,
  confirmacion_costos jsonb,
  confirmacion_stock jsonb,
  signo_cta_cte smallint,
  perc_iibb numeric(14,2) DEFAULT 0 NOT NULL,
  perc_iva numeric(14,2) DEFAULT 0 NOT NULL,
  imagen_path text,
  imputa_costo boolean DEFAULT true NOT NULL,
  fecha_modificacion timestamp with time zone,
  usuario_modificacion text,
  descuento numeric,
  CONSTRAINT comprobantes_compra_id_proveedor_fkey FOREIGN KEY (id_proveedor) REFERENCES proveedores(id_proveedor),
  CONSTRAINT comprobantes_compra_id_proveedor_tipo_comprobante_numero_co_key UNIQUE (id_proveedor, tipo_comprobante, numero_comprobante),
  CONSTRAINT comprobantes_compra_pkey PRIMARY KEY (id_comprobante),
  CONSTRAINT comprobantes_compra_signo_cta_cte_check CHECK ((signo_cta_cte = ANY (ARRAY[1, '-1'::integer])))
);

CREATE TABLE public.comprobantes_compra_nuevo (
  id_comprobante integer DEFAULT nextval('comprobantes_compra_nuevo_id_comprobante_seq'::regclass) NOT NULL,
  id_proveedor integer NOT NULL,
  tipo_comprobante character varying(20) NOT NULL,
  numero_comprobante character varying(30) NOT NULL,
  fecha_comprobante date NOT NULL,
  subtotal numeric(14,2) DEFAULT 0.00 NOT NULL,
  total_iva numeric(14,2) DEFAULT 0.00 NOT NULL,
  total_percepciones numeric(14,2) DEFAULT 0.00 NOT NULL,
  total_comprobante numeric(14,2) DEFAULT 0.00 NOT NULL,
  estado character varying(20) DEFAULT 'PENDIENTE'::character varying NOT NULL,
  usuario_responsable character varying(150) NOT NULL,
  fecha_registro timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
  nota_revision text,
  aprobado_por text,
  fecha_aprobacion timestamp without time zone,
  imputa_cta_cte boolean DEFAULT true NOT NULL,
  imputa_stock boolean DEFAULT true NOT NULL,
  cta_cte_aplicada_at timestamp with time zone,
  id_archivo_drive text,
  conciliacion jsonb,
  CONSTRAINT comprobantes_compra_nuevo_id_proveedor_fkey FOREIGN KEY (id_proveedor) REFERENCES proveedores_nuevo(id_proveedor),
  CONSTRAINT comprobantes_compra_nuevo_pkey PRIMARY KEY (id_comprobante),
  CONSTRAINT comprobantes_compra_nuevo_unico UNIQUE (id_proveedor, tipo_comprobante, numero_comprobante)
);

CREATE TABLE public.configuracion (
  clave text NOT NULL,
  valor text,
  actualizado_en timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT configuracion_pkey PRIMARY KEY (clave)
);

CREATE TABLE public.configuraciones_mapeo (
  id_mapeo integer DEFAULT nextval('configuraciones_mapeo_id_mapeo_seq'::regclass) NOT NULL,
  id_proveedor integer NOT NULL,
  nombre_mapeo character varying(100) NOT NULL,
  tipo_origen character varying(30) NOT NULL,
  columna_codigo character varying(80),
  columna_descripcion character varying(80) NOT NULL,
  columna_cantidad character varying(80),
  columna_precio character varying(80) NOT NULL,
  columna_descuento character varying(80),
  separador_csv character varying(5) DEFAULT ','::character varying,
  fila_inicio integer DEFAULT 1,
  activo boolean DEFAULT true NOT NULL,
  fecha_creacion timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
  CONSTRAINT configuraciones_mapeo_id_proveedor_fkey FOREIGN KEY (id_proveedor) REFERENCES proveedores(id_proveedor),
  CONSTRAINT configuraciones_mapeo_id_proveedor_nombre_mapeo_key UNIQUE (id_proveedor, nombre_mapeo),
  CONSTRAINT configuraciones_mapeo_pkey PRIMARY KEY (id_mapeo)
);

CREATE TABLE public.confirmaciones (
  id_confirmacion integer DEFAULT nextval('confirmaciones_id_confirmacion_seq'::regclass) NOT NULL,
  tipo text NOT NULL,
  referencia text NOT NULL,
  propuesta text NOT NULL,
  detalle jsonb DEFAULT '{}'::jsonb NOT NULL,
  estado text DEFAULT 'pendiente'::text NOT NULL,
  respuesta text,
  fecha_creacion timestamp without time zone DEFAULT now() NOT NULL,
  fecha_decision timestamp without time zone,
  CONSTRAINT confirmaciones_estado_check CHECK ((estado = ANY (ARRAY['pendiente'::text, 'aprobada'::text, 'rechazada'::text, 'aplicada'::text]))),
  CONSTRAINT confirmaciones_pkey PRIMARY KEY (id_confirmacion),
  CONSTRAINT confirmaciones_tipo_check CHECK ((tipo = ANY (ARRAY['ASIGNAR_PRODUCTO'::text, 'ALTA_PRODUCTO'::text, 'REACTIVAR_PRODUCTO'::text, 'CAMBIO_PRECIO'::text, 'CONFIRMAR_COSTO'::text, 'ALTA_PROVEEDOR'::text, 'FUNCION_DOCUMENTO'::text, 'LECTURA_DUDOSA'::text, 'DOCUMENTO_FALTANTE'::text, 'FUENTE_PRODUCTO'::text, 'REGLA'::text, 'CARGA_COMPROBANTE'::text])))
);

CREATE TABLE public.costos_baja_decision (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  id_producto integer NOT NULL,
  fuente text NOT NULL,
  documento text,
  fecha_fuente date NOT NULL,
  costo_fuente numeric(14,2) NOT NULL,
  costo_actual numeric(14,2) NOT NULL,
  decision text NOT NULL,
  nota text,
  usuario text,
  fecha timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT costos_baja_decision_decision_check CHECK ((decision = ANY (ARRAY['APLICADA'::text, 'OFERTA'::text, 'MANTENER'::text, 'ERROR'::text]))),
  CONSTRAINT costos_baja_decision_fuente_check CHECK ((fuente = ANY (ARRAY['comprobante'::text, 'lista'::text]))),
  CONSTRAINT costos_baja_decision_id_producto_fkey FOREIGN KEY (id_producto) REFERENCES productos(id_producto) ON DELETE CASCADE,
  CONSTRAINT costos_baja_decision_pkey PRIMARY KEY (id)
);

CREATE TABLE public.cuentas_proveedor (
  id_cuenta integer DEFAULT nextval('cuentas_proveedor_id_cuenta_seq'::regclass) NOT NULL,
  id_proveedor integer NOT NULL,
  saldo_deuda numeric(14,2) DEFAULT 0.00 NOT NULL,
  fecha_actualizacion timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
  CONSTRAINT cuentas_proveedor_id_proveedor_fkey FOREIGN KEY (id_proveedor) REFERENCES proveedores(id_proveedor),
  CONSTRAINT cuentas_proveedor_id_proveedor_key UNIQUE (id_proveedor),
  CONSTRAINT cuentas_proveedor_pkey PRIMARY KEY (id_cuenta)
);

CREATE TABLE public.cuidados_mascota (
  id_cuidado integer DEFAULT nextval('cuidados_mascota_id_cuidado_seq'::regclass) NOT NULL,
  id_mascota integer NOT NULL,
  user_id uuid DEFAULT auth.uid() NOT NULL,
  tipo text DEFAULT 'otro'::text NOT NULL,
  titulo text NOT NULL,
  fecha date NOT NULL,
  cada_dias integer,
  recordar boolean DEFAULT true NOT NULL,
  id_producto integer,
  ultimo_aviso date,
  creado_en timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT cuidados_mascota_cada_dias_check CHECK (((cada_dias >= 1) AND (cada_dias <= 730))),
  CONSTRAINT cuidados_mascota_id_mascota_fkey FOREIGN KEY (id_mascota) REFERENCES mascotas_cliente(id_mascota) ON DELETE CASCADE,
  CONSTRAINT cuidados_mascota_id_producto_fkey FOREIGN KEY (id_producto) REFERENCES productos(id_producto),
  CONSTRAINT cuidados_mascota_pkey PRIMARY KEY (id_cuidado),
  CONSTRAINT cuidados_mascota_tipo_check CHECK ((tipo = ANY (ARRAY['pipeta'::text, 'bano'::text, 'antiparasitario'::text, 'vacuna'::text, 'unas'::text, 'otro'::text]))),
  CONSTRAINT cuidados_mascota_titulo_check CHECK (((length(TRIM(BOTH FROM titulo)) >= 1) AND (length(TRIM(BOTH FROM titulo)) <= 60))),
  CONSTRAINT cuidados_mascota_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE
);

CREATE TABLE public.eventos_crecimiento (
  id bigint DEFAULT nextval('eventos_crecimiento_id_seq'::regclass) NOT NULL,
  tipo text NOT NULL,
  user_id uuid DEFAULT auth.uid(),
  id_producto integer,
  codigo text,
  creado_en timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT eventos_crecimiento_pkey PRIMARY KEY (id),
  CONSTRAINT eventos_crecimiento_tipo_check CHECK ((tipo = ANY (ARRAY['compartir_compra'::text, 'compartir_oferta'::text, 'compartir_codigo'::text, 'visita_ref'::text, 'repetir_pedido'::text, 'aviso_reposicion'::text, 'click_reposicion'::text, 'aviso_cuidado'::text])))
);

CREATE TABLE public.historial_costos (
  id_historial integer DEFAULT nextval('historial_costos_id_historial_seq'::regclass) NOT NULL,
  id_producto integer NOT NULL,
  costo_anterior numeric(12,2) NOT NULL,
  costo_nuevo numeric(12,2) NOT NULL,
  origen_cambio character varying(50) NOT NULL,
  usuario_responsable character varying(150) NOT NULL,
  fecha_registro timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
  CONSTRAINT historial_costos_id_producto_fkey FOREIGN KEY (id_producto) REFERENCES productos(id_producto),
  CONSTRAINT historial_costos_pkey PRIMARY KEY (id_historial)
);

CREATE TABLE public.historial_costos_producto (
  id_historial bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  id_producto bigint NOT NULL,
  id_proveedor bigint NOT NULL,
  precio_unitario numeric(10,2) NOT NULL,
  fecha_documento date NOT NULL,
  tipo_fuente character varying(20) NOT NULL,
  numero_documento character varying(50),
  cantidad_unitaria integer,
  fecha_registro timestamp with time zone DEFAULT now(),
  descuento_pct numeric(5,2) DEFAULT 0 NOT NULL,
  usuario_responsable text,
  CONSTRAINT historial_costos_producto_id_producto_fkey FOREIGN KEY (id_producto) REFERENCES productos(id_producto),
  CONSTRAINT historial_costos_producto_id_producto_id_proveedor_precio_u_key UNIQUE (id_producto, id_proveedor, precio_unitario, fecha_documento),
  CONSTRAINT historial_costos_producto_id_proveedor_fkey FOREIGN KEY (id_proveedor) REFERENCES proveedores(id_proveedor),
  CONSTRAINT historial_costos_producto_pkey PRIMARY KEY (id_historial)
);

CREATE TABLE public.historial_precios (
  id_historial bigint DEFAULT nextval('historial_precios_id_historial_seq'::regclass) NOT NULL,
  id_producto integer NOT NULL,
  precio_anterior numeric(12,2),
  precio_nuevo numeric(12,2) NOT NULL,
  tipo_cambio character varying(50) NOT NULL,
  porcentaje_cambio numeric(5,2),
  margen_anterior numeric(5,2),
  margen_nuevo numeric(5,2),
  fecha_cambio timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
  usuario_responsable character varying(100),
  documento_ref character varying(100),
  motivo text,
  CONSTRAINT historial_precios_id_producto_fkey FOREIGN KEY (id_producto) REFERENCES productos(id_producto) ON DELETE CASCADE,
  CONSTRAINT historial_precios_pkey PRIMARY KEY (id_historial),
  CONSTRAINT historial_precios_tipo_cambio_check CHECK (((tipo_cambio)::text = ANY ((ARRAY['COMPROBANTE'::character varying, 'MANUAL'::character varying, 'AUMENTO_GENERAL'::character varying, 'DESCUENTO'::character varying])::text[])))
);

CREATE TABLE public.imagen_candidatas (
  id bigint DEFAULT nextval('imagen_candidatas_id_seq'::regclass) NOT NULL,
  id_producto integer NOT NULL,
  url text NOT NULL,
  fuente text,
  creada_at timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT imagen_candidatas_id_producto_fkey FOREIGN KEY (id_producto) REFERENCES productos(id_producto) ON DELETE CASCADE,
  CONSTRAINT imagen_candidatas_id_producto_url_key UNIQUE (id_producto, url),
  CONSTRAINT imagen_candidatas_pkey PRIMARY KEY (id)
);

CREATE TABLE public.ingresos_sin_confirmar (
  id integer DEFAULT nextval('ingresos_sin_confirmar_id_seq'::regclass) NOT NULL,
  id_producto integer NOT NULL,
  cantidad numeric NOT NULL,
  nota text,
  usuario text,
  fecha timestamp with time zone DEFAULT now(),
  CONSTRAINT ingresos_sin_confirmar_pkey PRIMARY KEY (id)
);

CREATE TABLE public.items_compra (
  id_item integer DEFAULT nextval('items_compra_id_item_seq'::regclass) NOT NULL,
  id_comprobante integer NOT NULL,
  id_producto integer,
  codigo_proveedor character varying(50),
  descripcion_original character varying(250) NOT NULL,
  cantidad numeric(10,2) NOT NULL,
  precio_unitario numeric(12,2) NOT NULL,
  descuento_pct numeric(5,2) DEFAULT 0.00 NOT NULL,
  importe_total numeric(14,2) NOT NULL,
  estado_coincidencia character varying(20) DEFAULT 'PENDIENTE'::character varying NOT NULL,
  factor_unidad numeric DEFAULT 1 NOT NULL,
  archivo_pdf_url text,
  accion text,
  iva_pct numeric(5,2) DEFAULT 21 NOT NULL,
  perc_iibb numeric(14,2) DEFAULT 0 NOT NULL,
  perc_iva numeric(14,2) DEFAULT 0 NOT NULL,
  CONSTRAINT items_compra_id_comprobante_fkey FOREIGN KEY (id_comprobante) REFERENCES comprobantes_compra(id_comprobante) ON DELETE CASCADE,
  CONSTRAINT items_compra_id_producto_fkey FOREIGN KEY (id_producto) REFERENCES productos(id_producto),
  CONSTRAINT items_compra_pkey PRIMARY KEY (id_item)
);

CREATE TABLE public.items_compra_nuevo (
  id_item integer DEFAULT nextval('items_compra_nuevo_id_item_seq'::regclass) NOT NULL,
  id_comprobante integer NOT NULL,
  id_producto integer,
  codigo_proveedor character varying(50),
  descripcion_original character varying(250) NOT NULL,
  cantidad numeric(10,2) NOT NULL,
  precio_unitario numeric(12,2) NOT NULL,
  descuento_pct numeric(5,2) DEFAULT 0.00 NOT NULL,
  importe_total numeric(14,2) NOT NULL,
  estado_coincidencia character varying(20) DEFAULT 'PENDIENTE'::character varying NOT NULL,
  factor_unidad numeric DEFAULT 1 NOT NULL,
  archivo_pdf_url text,
  accion text,
  CONSTRAINT items_compra_nuevo_id_comprobante_fkey FOREIGN KEY (id_comprobante) REFERENCES comprobantes_compra_nuevo(id_comprobante) ON DELETE CASCADE,
  CONSTRAINT items_compra_nuevo_id_producto_fkey FOREIGN KEY (id_producto) REFERENCES productos(id_producto),
  CONSTRAINT items_compra_nuevo_pkey PRIMARY KEY (id_item)
);

CREATE TABLE public.items_venta (
  id_item_venta integer DEFAULT nextval('items_venta_id_item_venta_seq'::regclass) NOT NULL,
  id_venta integer NOT NULL,
  id_producto integer NOT NULL,
  cantidad numeric(10,2) NOT NULL,
  precio_unitario numeric(12,2) NOT NULL,
  descuento_item_pct numeric(5,2) DEFAULT 0.00 NOT NULL,
  importe_total numeric(14,2) NOT NULL,
  CONSTRAINT items_venta_id_producto_fkey FOREIGN KEY (id_producto) REFERENCES productos(id_producto),
  CONSTRAINT items_venta_id_venta_fkey FOREIGN KEY (id_venta) REFERENCES ventas(id_venta) ON DELETE CASCADE NOT VALID,
  CONSTRAINT items_venta_pkey PRIMARY KEY (id_item_venta)
);

CREATE TABLE public.listas_importadas (
  id_lista_importada bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  id_proveedor integer NOT NULL,
  nombre_lista text NOT NULL,
  fecha_lista date NOT NULL,
  usuario_responsable text NOT NULL,
  filas_totales integer DEFAULT 0 NOT NULL,
  resumen jsonb DEFAULT '{}'::jsonb NOT NULL,
  estado_final text NOT NULL,
  fecha_registro timestamp without time zone DEFAULT now() NOT NULL,
  CONSTRAINT listas_importadas_estado_check CHECK ((estado_final = ANY (ARRAY['aplicado'::text, 'aplicado_con_errores'::text]))),
  CONSTRAINT listas_importadas_id_proveedor_fkey FOREIGN KEY (id_proveedor) REFERENCES proveedores(id_proveedor),
  CONSTRAINT listas_importadas_pkey PRIMARY KEY (id_lista_importada)
);

CREATE TABLE public.margenes_categoria (
  id_margen integer DEFAULT nextval('margenes_categoria_id_margen_seq'::regclass) NOT NULL,
  categoria text NOT NULL,
  presentacion text NOT NULL,
  margen numeric(6,2) NOT NULL,
  CONSTRAINT margenes_categoria_categoria_presentacion_key UNIQUE (categoria, presentacion),
  CONSTRAINT margenes_categoria_margen_check CHECK ((margen >= (0)::numeric)),
  CONSTRAINT margenes_categoria_pkey PRIMARY KEY (id_margen)
);

CREATE TABLE public.mascotas_cliente (
  id_mascota integer DEFAULT nextval('mascotas_cliente_id_mascota_seq'::regclass) NOT NULL,
  user_id uuid DEFAULT auth.uid() NOT NULL,
  nombre text NOT NULL,
  especie text DEFAULT 'perro'::text NOT NULL,
  id_producto integer,
  dias_duracion integer,
  ultimo_aviso date,
  creado_en timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT mascotas_cliente_check CHECK (((id_producto IS NULL) = (dias_duracion IS NULL))),
  CONSTRAINT mascotas_cliente_dias_duracion_check CHECK (((dias_duracion >= 1) AND (dias_duracion <= 365))),
  CONSTRAINT mascotas_cliente_especie_check CHECK ((especie = ANY (ARRAY['perro'::text, 'gato'::text, 'otro'::text]))),
  CONSTRAINT mascotas_cliente_id_producto_fkey FOREIGN KEY (id_producto) REFERENCES productos(id_producto),
  CONSTRAINT mascotas_cliente_nombre_check CHECK (((length(TRIM(BOTH FROM nombre)) >= 1) AND (length(TRIM(BOTH FROM nombre)) <= 40))),
  CONSTRAINT mascotas_cliente_pkey PRIMARY KEY (id_mascota),
  CONSTRAINT mascotas_cliente_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE
);

CREATE TABLE public.medios_pago (
  id_medio integer DEFAULT nextval('medios_pago_id_medio_seq'::regclass) NOT NULL,
  nombre character varying(80) NOT NULL,
  tipo character varying(30) NOT NULL,
  activo boolean DEFAULT true NOT NULL,
  CONSTRAINT medios_pago_nombre_key UNIQUE (nombre),
  CONSTRAINT medios_pago_pkey PRIMARY KEY (id_medio)
);

CREATE TABLE public.movimientos_cuenta_proveedor (
  id_movimiento_cc integer DEFAULT nextval('movimientos_cuenta_proveedor_id_movimiento_cc_seq'::regclass) NOT NULL,
  id_proveedor integer NOT NULL,
  tipo character varying(30) NOT NULL,
  concepto character varying(200) NOT NULL,
  referencia_id character varying(100),
  importe numeric(14,2) NOT NULL,
  saldo_resultante numeric(14,2) NOT NULL,
  usuario_responsable character varying(150) NOT NULL,
  fecha_operacion date NOT NULL,
  fecha_registro timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
  es_credito boolean DEFAULT false,
  CONSTRAINT movimientos_cuenta_proveedor_id_proveedor_fkey FOREIGN KEY (id_proveedor) REFERENCES proveedores(id_proveedor),
  CONSTRAINT movimientos_cuenta_proveedor_pkey PRIMARY KEY (id_movimiento_cc)
);

CREATE TABLE public.movimientos_cuenta_proveedor_nuevo (
  id_movimiento_cc integer DEFAULT nextval('movimientos_cuenta_proveedor_nuevo_id_movimiento_cc_seq'::regclass) NOT NULL,
  id_proveedor integer NOT NULL,
  tipo character varying(30) NOT NULL,
  concepto character varying(200) NOT NULL,
  referencia_id character varying(100),
  importe numeric(14,2) NOT NULL,
  saldo_resultante numeric(14,2) NOT NULL,
  usuario_responsable character varying(150) NOT NULL,
  fecha_operacion date NOT NULL,
  fecha_registro timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
  es_credito boolean DEFAULT false,
  CONSTRAINT movimientos_cuenta_proveedor_nuevo_id_proveedor_fkey FOREIGN KEY (id_proveedor) REFERENCES proveedores_nuevo(id_proveedor),
  CONSTRAINT movimientos_cuenta_proveedor_nuevo_pkey PRIMARY KEY (id_movimiento_cc)
);

CREATE TABLE public.movimientos_stock (
  id_movimiento integer DEFAULT nextval('movimientos_stock_id_movimiento_seq'::regclass) NOT NULL,
  id_producto integer NOT NULL,
  tipo_movimiento character varying(20) NOT NULL,
  cantidad numeric(10,2) NOT NULL,
  stock_resultante numeric(10,2) NOT NULL,
  origen character varying(50) NOT NULL,
  referencia_id character varying(100),
  usuario_responsable character varying(150) NOT NULL,
  fecha_registro timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
  CONSTRAINT movimientos_stock_id_producto_fkey FOREIGN KEY (id_producto) REFERENCES productos(id_producto),
  CONSTRAINT movimientos_stock_pkey PRIMARY KEY (id_movimiento)
);

CREATE TABLE public.mp_transacciones (
  id integer DEFAULT nextval('mp_transacciones_id_seq'::regclass) NOT NULL,
  id_venta integer NOT NULL,
  payment_id text NOT NULL,
  preference_id text,
  status text,
  amount numeric(10,2),
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  CONSTRAINT mp_transacciones_payment_id_key UNIQUE (payment_id),
  CONSTRAINT mp_transacciones_pkey PRIMARY KEY (id)
);

CREATE TABLE public.ofertas (
  id_oferta integer GENERATED ALWAYS AS IDENTITY NOT NULL,
  id_producto integer NOT NULL,
  precio_oferta numeric(12,2) NOT NULL,
  desde timestamp with time zone DEFAULT now() NOT NULL,
  hasta timestamp with time zone,
  activa boolean DEFAULT true NOT NULL,
  banner boolean DEFAULT false NOT NULL,
  CONSTRAINT ofertas_id_producto_fkey FOREIGN KEY (id_producto) REFERENCES productos(id_producto) ON DELETE CASCADE,
  CONSTRAINT ofertas_pkey PRIMARY KEY (id_oferta),
  CONSTRAINT ofertas_precio_oferta_check CHECK ((precio_oferta >= (0)::numeric))
);

CREATE TABLE public.pagos (
  id_pago integer DEFAULT nextval('pagos_id_pago_seq'::regclass) NOT NULL,
  id_venta integer NOT NULL,
  id_medio integer NOT NULL,
  monto numeric(14,2) NOT NULL,
  referencia_externa character varying(100),
  fecha_registro timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
  CONSTRAINT pagos_id_medio_fkey FOREIGN KEY (id_medio) REFERENCES medios_pago(id_medio),
  CONSTRAINT pagos_id_venta_fkey FOREIGN KEY (id_venta) REFERENCES ventas(id_venta) NOT VALID,
  CONSTRAINT pagos_pkey PRIMARY KEY (id_pago)
);

CREATE TABLE public.pagos_proveedor (
  id_pago_prov integer DEFAULT nextval('pagos_proveedor_id_pago_prov_seq'::regclass) NOT NULL,
  id_proveedor integer NOT NULL,
  id_movimiento_cc integer,
  medio_pago character varying(50) NOT NULL,
  monto numeric(14,2) NOT NULL,
  numero_referencia character varying(100),
  fecha_pago date NOT NULL,
  observaciones text,
  usuario_responsable character varying(150) NOT NULL,
  fecha_registro timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
  CONSTRAINT pagos_proveedor_id_movimiento_cc_fkey FOREIGN KEY (id_movimiento_cc) REFERENCES movimientos_cuenta_proveedor(id_movimiento_cc),
  CONSTRAINT pagos_proveedor_id_proveedor_fkey FOREIGN KEY (id_proveedor) REFERENCES proveedores(id_proveedor),
  CONSTRAINT pagos_proveedor_pkey PRIMARY KEY (id_pago_prov)
);

CREATE TABLE public.perfil_lista_proveedor (
  id_proveedor integer NOT NULL,
  datos jsonb NOT NULL,
  usuario_responsable text,
  fecha timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT perfil_lista_proveedor_id_proveedor_fkey FOREIGN KEY (id_proveedor) REFERENCES proveedores(id_proveedor) ON DELETE CASCADE,
  CONSTRAINT perfil_lista_proveedor_pkey PRIMARY KEY (id_proveedor)
);

CREATE TABLE public.perfiles (
  id uuid NOT NULL,
  nombre text,
  telefono text,
  rol text DEFAULT 'cliente'::text NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  permisos text[] DEFAULT '{}'::text[] NOT NULL,
  email text,
  CONSTRAINT perfiles_id_fkey FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE,
  CONSTRAINT perfiles_permisos_validos CHECK ((permisos <@ ARRAY['stock'::text, 'ventas'::text, 'pedidos'::text, 'productos'::text, 'ofertas'::text, 'ingreso'::text, 'compras'::text, 'proveedores'::text, 'propuestas'::text, 'drive'::text, 'productos.datos'::text, 'productos.imagen'::text, 'productos.stock'::text, 'productos.publicar'::text, 'productos.precios'::text, 'productos.costos'::text])),
  CONSTRAINT perfiles_pkey PRIMARY KEY (id),
  CONSTRAINT perfiles_rol_check CHECK ((rol = ANY (ARRAY['cliente'::text, 'vendedor'::text, 'administrador'::text])))
);

CREATE TABLE public.precios (
  id_precio integer DEFAULT nextval('precios_id_precio_seq'::regclass) NOT NULL,
  id_producto integer NOT NULL,
  costo_unitario numeric(12,2) DEFAULT 0.00 NOT NULL,
  margen_publico numeric(5,2) DEFAULT 0.00 NOT NULL,
  precio_publico numeric(12,2) DEFAULT 0.00 NOT NULL,
  margen_reventa numeric(5,2) DEFAULT 0.00 NOT NULL,
  precio_reventa numeric(12,2) DEFAULT 0.00 NOT NULL,
  fecha_actualizacion timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
  CONSTRAINT precios_id_producto_fkey FOREIGN KEY (id_producto) REFERENCES productos(id_producto) ON DELETE CASCADE,
  CONSTRAINT precios_id_producto_key UNIQUE (id_producto),
  CONSTRAINT precios_pkey PRIMARY KEY (id_precio)
);

CREATE TABLE public.productos (
  id_producto integer DEFAULT nextval('productos_id_producto_seq'::regclass) NOT NULL,
  codigo_interno character varying(50) NOT NULL,
  nombre character varying(200) NOT NULL,
  categoria character varying(50) NOT NULL,
  tiene_iva boolean DEFAULT true NOT NULL,
  es_fraccion boolean DEFAULT false NOT NULL,
  tipo_fraccion character varying(20) DEFAULT NULL::character varying,
  stock_actual numeric(10,2) DEFAULT 0.00 NOT NULL,
  stock_minimo numeric(10,2) DEFAULT 0.00 NOT NULL,
  estado character varying(20) DEFAULT 'ACTIVO'::character varying NOT NULL,
  fecha_alta timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
  fecha_actualizacion timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
  marca character varying,
  descripcion text,
  imagen_url text,
  visible_web boolean DEFAULT false NOT NULL,
  usuario_actualizacion character varying(150),
  precio_referencia boolean DEFAULT false NOT NULL,
  imagen_url_opcion text,
  imagen_intentada_at timestamp with time zone,
  fuente_url text,
  imagen_intentos smallint DEFAULT 0 NOT NULL,
  stock_confirmado_at timestamp with time zone,
  id_producto_padre integer,
  cantidad_fraccion numeric,
  percepcion_pct numeric(5,2) DEFAULT 0 NOT NULL,
  retencion_pct numeric(5,2) DEFAULT 0 NOT NULL,
  codigo_ean text,
  descuento_pct numeric(5,2) DEFAULT 0 NOT NULL,
  es_insumo boolean DEFAULT false NOT NULL,
  ingresos_base numeric(12,2) DEFAULT 0 NOT NULL,
  ingresos_base_hasta date,
  vencimiento date,
  stock_referencia numeric(12,2),
  seccion text,
  costo_base numeric,
  iva_pct numeric DEFAULT 21,
  receta_id_producto integer,
  receta_pct numeric(7,3),
  receta_cantidad numeric(12,5),
  id_proveedor integer,
  CONSTRAINT productos_codigo_interno_key UNIQUE (codigo_interno),
  CONSTRAINT productos_id_producto_padre_fkey FOREIGN KEY (id_producto_padre) REFERENCES productos(id_producto),
  CONSTRAINT productos_id_proveedor_fkey FOREIGN KEY (id_proveedor) REFERENCES proveedores(id_proveedor),
  CONSTRAINT productos_pkey PRIMARY KEY (id_producto),
  CONSTRAINT productos_receta_chk CHECK ((((receta_id_producto IS NULL) AND (receta_pct IS NULL) AND (receta_cantidad IS NULL)) OR ((receta_id_producto IS NOT NULL) AND (receta_id_producto <> id_producto) AND (((receta_pct IS NOT NULL) AND (receta_pct > (0)::numeric) AND (receta_cantidad IS NULL)) OR ((receta_cantidad IS NOT NULL) AND (receta_cantidad > (0)::numeric) AND (receta_pct IS NULL)))))),
  CONSTRAINT productos_receta_id_producto_fkey FOREIGN KEY (receta_id_producto) REFERENCES productos(id_producto)
);

CREATE TABLE public.propuestas_compra (
  id_propuesta integer GENERATED ALWAYS AS IDENTITY NOT NULL,
  id_producto integer,
  cantidad_sugerida numeric(12,3) NOT NULL,
  motivo text,
  estado character varying DEFAULT 'PENDIENTE'::character varying NOT NULL,
  creado_por uuid DEFAULT auth.uid(),
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  nombre_nuevo text,
  categoria_nueva text,
  proveedores_evaluar text,
  costos_referencia text,
  buscar_proveedor boolean DEFAULT false NOT NULL,
  CONSTRAINT propuesta_producto_o_nombre CHECK (((id_producto IS NOT NULL) OR (NULLIF(TRIM(BOTH FROM nombre_nuevo), ''::text) IS NOT NULL))),
  CONSTRAINT propuestas_compra_cantidad_sugerida_check CHECK ((cantidad_sugerida > (0)::numeric)),
  CONSTRAINT propuestas_compra_estado_check CHECK (((estado)::text = ANY ((ARRAY['PENDIENTE'::character varying, 'APROBADA'::character varying, 'DESCARTADA'::character varying])::text[]))),
  CONSTRAINT propuestas_compra_id_producto_fkey FOREIGN KEY (id_producto) REFERENCES productos(id_producto),
  CONSTRAINT propuestas_compra_pkey PRIMARY KEY (id_propuesta)
);

CREATE TABLE public.propuestas_mapeo (
  id_propuesta bigint DEFAULT nextval('propuestas_mapeo_id_propuesta_seq'::regclass) NOT NULL,
  id_item integer NOT NULL,
  id_producto_propuesto integer NOT NULL,
  ratio_similitud numeric(4,3),
  estado character varying(20) DEFAULT 'pendiente'::character varying,
  usuario_confirmacion character varying(100),
  fecha_confirmacion timestamp with time zone,
  created_at timestamp with time zone DEFAULT now(),
  CONSTRAINT propuestas_mapeo_pkey PRIMARY KEY (id_propuesta)
);

CREATE TABLE public.proveedores (
  id_proveedor integer DEFAULT nextval('proveedores_id_proveedor_seq'::regclass) NOT NULL,
  razon_social character varying(200) NOT NULL,
  cuit character varying(15),
  condicion_iva character varying(30) DEFAULT 'RESPONSABLE_INSCRIPTO'::character varying NOT NULL,
  telefono character varying(30),
  email character varying(150),
  direccion character varying(200),
  estado character varying(20) DEFAULT 'ACTIVO'::character varying NOT NULL,
  fecha_creacion timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
  documento_cta_cte text DEFAULT 'FACTURA'::text NOT NULL,
  afecta_stock boolean DEFAULT true NOT NULL,
  celular text,
  contacto text,
  nota text,
  fecha_modificacion timestamp with time zone,
  usuario_modificacion text,
  CONSTRAINT chk_doc_cta_cte CHECK ((documento_cta_cte = ANY (ARRAY['FACTURA'::text, 'REMITO'::text]))),
  CONSTRAINT proveedores_cuit_key UNIQUE (cuit),
  CONSTRAINT proveedores_pkey PRIMARY KEY (id_proveedor)
);

CREATE TABLE public.proveedores_nuevo (
  id_proveedor integer DEFAULT nextval('proveedores_nuevo_id_proveedor_seq'::regclass) NOT NULL,
  razon_social character varying(200) NOT NULL,
  cuit character varying(15),
  condicion_iva character varying(30) DEFAULT 'RESPONSABLE_INSCRIPTO'::character varying NOT NULL,
  telefono character varying(30),
  email character varying(150),
  direccion character varying(200),
  estado character varying(20) DEFAULT 'ACTIVO'::character varying NOT NULL,
  fecha_creacion timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
  documento_cta_cte text DEFAULT 'FACTURA'::text NOT NULL,
  CONSTRAINT chk_doc_cta_cte_nuevo CHECK ((documento_cta_cte = ANY (ARRAY['FACTURA'::text, 'REMITO'::text]))),
  CONSTRAINT proveedores_nuevo_cuit_key UNIQUE (cuit),
  CONSTRAINT proveedores_nuevo_pkey PRIMARY KEY (id_proveedor)
);

CREATE TABLE public.push_suscripciones (
  endpoint text NOT NULL,
  p256dh text NOT NULL,
  auth text NOT NULL,
  creado_en timestamp with time zone DEFAULT now() NOT NULL,
  user_id uuid,
  CONSTRAINT push_suscripciones_pkey PRIMARY KEY (endpoint),
  CONSTRAINT push_suscripciones_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE SET NULL
);

CREATE TABLE public.referidos (
  id_referido integer DEFAULT nextval('referidos_id_referido_seq'::regclass) NOT NULL,
  referidor uuid NOT NULL,
  referido uuid NOT NULL,
  codigo text NOT NULL,
  id_venta_referido integer,
  descuento_referido numeric DEFAULT 0 NOT NULL,
  premio_estado text DEFAULT 'ESPERANDO'::text NOT NULL,
  id_venta_premio integer,
  descuento_premio numeric DEFAULT 0 NOT NULL,
  creado_en timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT referidos_check CHECK ((referidor <> referido)),
  CONSTRAINT referidos_id_venta_premio_fkey FOREIGN KEY (id_venta_premio) REFERENCES ventas(id_venta),
  CONSTRAINT referidos_id_venta_referido_fkey FOREIGN KEY (id_venta_referido) REFERENCES ventas(id_venta),
  CONSTRAINT referidos_pkey PRIMARY KEY (id_referido),
  CONSTRAINT referidos_premio_estado_check CHECK ((premio_estado = ANY (ARRAY['ESPERANDO'::text, 'DISPONIBLE'::text, 'USADO'::text]))),
  CONSTRAINT referidos_referido_fkey FOREIGN KEY (referido) REFERENCES auth.users(id) ON DELETE CASCADE,
  CONSTRAINT referidos_referido_key UNIQUE (referido),
  CONSTRAINT referidos_referidor_fkey FOREIGN KEY (referidor) REFERENCES auth.users(id) ON DELETE CASCADE
);

CREATE TABLE public.regla_impacto_historial (
  id bigint DEFAULT nextval('regla_impacto_historial_id_seq'::regclass) NOT NULL,
  id_proveedor integer NOT NULL,
  tipo_comprobante text NOT NULL,
  antes_cta_cte boolean,
  despues_cta_cte boolean NOT NULL,
  antes_stock boolean,
  despues_stock boolean NOT NULL,
  usuario text,
  motivo text,
  fecha timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT regla_impacto_historial_pkey PRIMARY KEY (id)
);

CREATE TABLE public.regla_impacto_proveedor (
  id_proveedor integer NOT NULL,
  tipo_comprobante text NOT NULL,
  afecta_cta_cte boolean,
  afecta_stock boolean,
  actualizado_por text,
  actualizado_at timestamp with time zone DEFAULT now() NOT NULL,
  accion_cta_cte text NOT NULL,
  accion_stock text NOT NULL,
  accion_costo text DEFAULT 'sin_accion'::text NOT NULL,
  CONSTRAINT regla_impacto_proveedor_accion_costo_check CHECK ((accion_costo = ANY (ARRAY['suma'::text, 'sin_accion'::text]))),
  CONSTRAINT regla_impacto_proveedor_accion_cta_cte_check CHECK ((accion_cta_cte = ANY (ARRAY['suma'::text, 'resta'::text, 'sin_accion'::text]))),
  CONSTRAINT regla_impacto_proveedor_accion_stock_check CHECK ((accion_stock = ANY (ARRAY['suma'::text, 'resta'::text, 'sin_accion'::text]))),
  CONSTRAINT regla_impacto_proveedor_id_proveedor_fkey FOREIGN KEY (id_proveedor) REFERENCES proveedores(id_proveedor),
  CONSTRAINT regla_impacto_proveedor_pkey PRIMARY KEY (id_proveedor, tipo_comprobante),
  CONSTRAINT regla_impacto_proveedor_tipo_comprobante_fkey FOREIGN KEY (tipo_comprobante) REFERENCES tipos_comprobante(nombre)
);

CREATE TABLE public.respaldo_20261125_precios (
  id_precio integer,
  id_producto integer,
  costo_unitario numeric(12,2),
  margen_publico numeric(5,2),
  precio_publico numeric(12,2),
  margen_reventa numeric(5,2),
  precio_reventa numeric(12,2),
  fecha_actualizacion timestamp without time zone
);

CREATE TABLE public.respaldo_20261125_productos (
  id_producto integer,
  codigo_interno character varying(50),
  nombre character varying(200),
  categoria character varying(50),
  tiene_iva boolean,
  es_fraccion boolean,
  tipo_fraccion character varying(20),
  stock_actual numeric(10,2),
  stock_minimo numeric(10,2),
  estado character varying(20),
  fecha_alta timestamp without time zone,
  fecha_actualizacion timestamp without time zone,
  marca character varying,
  descripcion text,
  imagen_url text,
  visible_web boolean,
  usuario_actualizacion character varying(150),
  precio_referencia boolean,
  imagen_url_opcion text,
  imagen_intentada_at timestamp with time zone,
  fuente_url text,
  imagen_intentos smallint,
  stock_confirmado_at timestamp with time zone,
  id_producto_padre integer,
  cantidad_fraccion numeric,
  percepcion_pct numeric(5,2),
  retencion_pct numeric(5,2),
  codigo_ean text,
  descuento_pct numeric(5,2),
  es_insumo boolean,
  ingresos_base numeric(12,2),
  ingresos_base_hasta date,
  vencimiento date,
  stock_referencia numeric(12,2),
  seccion text,
  costo_base numeric,
  iva_pct numeric
);

CREATE TABLE public.saldo_inicial_proveedor (
  id_proveedor integer NOT NULL,
  fecha_corte date NOT NULL,
  saldo numeric(14,2) NOT NULL,
  nota text,
  creado_por text DEFAULT 'Ly'::text,
  creado_at timestamp with time zone DEFAULT now(),
  CONSTRAINT saldo_inicial_proveedor_id_proveedor_fkey FOREIGN KEY (id_proveedor) REFERENCES proveedores(id_proveedor),
  CONSTRAINT saldo_inicial_proveedor_pkey PRIMARY KEY (id_proveedor)
);

CREATE TABLE public.saphirus_catalogo (
  id bigint DEFAULT nextval('saphirus_catalogo_id_seq'::regclass) NOT NULL,
  id_producto integer NOT NULL,
  aroma text DEFAULT ''::text NOT NULL,
  nombre text NOT NULL,
  marca text,
  ean text,
  sku text,
  imagen_url text,
  cantidad numeric(12,3) DEFAULT 0 NOT NULL,
  tamano text DEFAULT 'Único'::text NOT NULL,
  usuario_actualizacion text,
  fecha_actualizacion timestamp with time zone DEFAULT now() NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT saphirus_catalogo_id_producto_fkey FOREIGN KEY (id_producto) REFERENCES productos(id_producto) ON DELETE CASCADE,
  CONSTRAINT saphirus_catalogo_pkey PRIMARY KEY (id),
  CONSTRAINT saphirus_catalogo_unico UNIQUE (id_producto, aroma, tamano)
);

CREATE TABLE public.tipos_comprobante (
  id integer DEFAULT nextval('tipos_comprobante_id_seq'::regclass) NOT NULL,
  nombre text NOT NULL,
  movimiento text NOT NULL,
  activo boolean DEFAULT true NOT NULL,
  es_custom boolean DEFAULT false NOT NULL,
  CONSTRAINT tipos_comprobante_movimiento_check CHECK ((movimiento = ANY (ARRAY['debe'::text, 'haber'::text, 'neutral'::text]))),
  CONSTRAINT tipos_comprobante_nombre_key UNIQUE (nombre),
  CONSTRAINT tipos_comprobante_pkey PRIMARY KEY (id)
);

CREATE TABLE public.tmp_ocr (
  id text,
  clase text,
  numero text,
  monto numeric,
  fecha text
);

CREATE TABLE public.usuarios_autorizados (
  id_usuario integer DEFAULT nextval('usuarios_autorizados_id_usuario_seq'::regclass) NOT NULL,
  email character varying(150) NOT NULL,
  nombre character varying(100) NOT NULL,
  rol character varying(20) DEFAULT 'ADMIN'::character varying NOT NULL,
  estado character varying(20) DEFAULT 'ACTIVO'::character varying NOT NULL,
  fecha_creacion timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
  ultimo_ingreso timestamp without time zone,
  CONSTRAINT usuarios_autorizados_email_key UNIQUE (email),
  CONSTRAINT usuarios_autorizados_pkey PRIMARY KEY (id_usuario)
);

CREATE TABLE public.ventas (
  id_venta integer DEFAULT nextval('ventas_id_venta_seq'::regclass) NOT NULL,
  operacion_id character varying(64) NOT NULL,
  id_cliente integer,
  fecha_venta timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
  subtotal numeric(14,2) DEFAULT 0.00 NOT NULL,
  descuento_global numeric(14,2) DEFAULT 0.00 NOT NULL,
  total numeric(14,2) DEFAULT 0.00 NOT NULL,
  estado character varying(20) DEFAULT 'CONFIRMADA'::character varying NOT NULL,
  motivo_anulacion text,
  usuario_responsable character varying(150) NOT NULL,
  fecha_registro timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
  canal character varying DEFAULT 'MOSTRADOR'::character varying NOT NULL,
  id_medio_pedido integer,
  nota_pedido text,
  mp_payment_id text,
  costo_envio numeric(12,2) DEFAULT 0 NOT NULL,
  envio_cobrado boolean DEFAULT false NOT NULL,
  envio_medio text,
  en_registro boolean DEFAULT false NOT NULL,
  CONSTRAINT ventas_costo_envio_check CHECK ((costo_envio >= (0)::numeric)),
  CONSTRAINT ventas_id_cliente_fkey FOREIGN KEY (id_cliente) REFERENCES clientes(id_cliente),
  CONSTRAINT ventas_id_medio_pedido_fkey FOREIGN KEY (id_medio_pedido) REFERENCES medios_pago(id_medio),
  CONSTRAINT ventas_operacion_id_key UNIQUE (operacion_id),
  CONSTRAINT ventas_pkey PRIMARY KEY (id_venta)
);

CREATE TABLE public.vinculo_lista_proveedor (
  id_vinculo bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  id_proveedor integer NOT NULL,
  tipo text NOT NULL,
  clave text NOT NULL,
  texto_original text NOT NULL,
  id_producto integer NOT NULL,
  usuario_responsable text,
  fecha timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT vinculo_lista_proveedor_id_producto_fkey FOREIGN KEY (id_producto) REFERENCES productos(id_producto) ON DELETE CASCADE,
  CONSTRAINT vinculo_lista_proveedor_id_proveedor_fkey FOREIGN KEY (id_proveedor) REFERENCES proveedores(id_proveedor) ON DELETE CASCADE,
  CONSTRAINT vinculo_lista_proveedor_id_proveedor_tipo_clave_key UNIQUE (id_proveedor, tipo, clave),
  CONSTRAINT vinculo_lista_proveedor_pkey PRIMARY KEY (id_vinculo),
  CONSTRAINT vinculo_lista_proveedor_tipo_check CHECK ((tipo = ANY (ARRAY['codigo'::text, 'descripcion'::text])))
);

CREATE OR REPLACE VIEW public.catalogo_web AS
 SELECT p.id_producto,
    p.nombre,
    p.marca,
    p.descripcion,
    p.imagen_url,
    p.categoria,
    p.es_fraccion,
    p.tipo_fraccion,
    pr.precio_publico,
    true AS disponible,
    ( SELECT o.precio_oferta
           FROM ofertas o
          WHERE o.id_producto = p.id_producto AND o.activa AND o.desde <= now() AND (o.hasta IS NULL OR o.hasta > now())
          ORDER BY o.desde DESC
         LIMIT 1) AS precio_oferta,
    p.id_producto_padre,
    p.cantidad_fraccion
   FROM productos p
     LEFT JOIN precios pr ON pr.id_producto = p.id_producto
  WHERE p.estado::text = 'ACTIVO'::text AND p.visible_web AND COALESCE(pr.precio_publico, 0::numeric) > 0::numeric;;

CREATE OR REPLACE VIEW public.items_compra_pendientes_limpios AS
 SELECT id_item,
    id_comprobante,
    id_producto,
    codigo_proveedor,
    descripcion_original,
    cantidad,
    precio_unitario,
    descuento_pct,
    importe_total,
    estado_coincidencia,
    factor_unidad,
    archivo_pdf_url
   FROM items_compra i
  WHERE id_producto IS NULL AND estado_coincidencia::text = 'SIN_COINCIDENCIA'::text AND NOT (EXISTS ( SELECT 1
           FROM items_compra i2
          WHERE i2.id_comprobante = i.id_comprobante AND i2.id_producto IS NOT NULL AND i2.descripcion_original::text ~~ concat('%', split_part(i.descripcion_original::text, ' x'::text, 1), '%')));;

CREATE OR REPLACE VIEW public.panel_productos AS
 SELECT p.id_producto,
    p.codigo_interno,
    p.nombre,
    p.marca,
    p.categoria,
    p.es_fraccion,
    p.tipo_fraccion,
    p.stock_actual,
    p.stock_minimo,
    p.estado,
    p.visible_web,
    pr.precio_publico,
    pr.precio_reventa,
    ( SELECT o.precio_oferta
           FROM ofertas o
          WHERE o.id_producto = p.id_producto AND o.activa AND o.desde <= now() AND (o.hasta IS NULL OR o.hasta > now())
          ORDER BY o.desde DESC
         LIMIT 1) AS precio_oferta
   FROM productos p
     LEFT JOIN precios pr ON pr.id_producto = p.id_producto
  WHERE es_staff();;

CREATE OR REPLACE VIEW public.pedido_items AS
 SELECT i.id_venta,
    p.nombre,
    p.es_fraccion,
    p.tipo_fraccion,
    i.cantidad,
    i.precio_unitario,
    i.importe_total
   FROM items_venta i
     JOIN ventas v ON v.id_venta = i.id_venta
     JOIN productos p ON p.id_producto = i.id_producto
     LEFT JOIN clientes c ON c.id_cliente = v.id_cliente
  WHERE es_staff() OR c.user_id = auth.uid();;

CREATE OR REPLACE VIEW public.precios_venta AS
 SELECT id_precio,
    id_producto,
    precio_publico,
    precio_reventa,
    fecha_actualizacion
   FROM precios
  WHERE tiene_permiso('productos.precios'::text) OR tiene_permiso('productos.costos'::text);;

CREATE OR REPLACE VIEW public.v_compra_sugerida AS
 WITH cfg AS (
         SELECT COALESCE(( SELECT configuracion.valor::numeric AS valor
                   FROM configuracion
                  WHERE configuracion.clave = 'cobertura_compra_dias'::text), 30::numeric) AS cob
        ), dias AS (
         SELECT GREATEST(CURRENT_DATE - '2024-11-01'::date, 1)::numeric AS n
        ), sis AS (
         SELECT i.id_producto,
            sum(i.cantidad * COALESCE(i.factor_unidad, 1::numeric)) AS cant
           FROM items_compra i
             JOIN comprobantes_compra c USING (id_comprobante)
             JOIN productos p_1 ON p_1.id_producto = i.id_producto
          WHERE c.estado::text = 'APROBADO'::text AND c.tipo_comprobante::text !~~* 'NOTA_%'::text AND (i.estado_coincidencia::text <> ALL (ARRAY['DESCARTADO'::character varying, 'IGNORAR'::character varying]::text[])) AND c.fecha_comprobante > COALESCE(p_1.ingresos_base_hasta, '2024-11-01'::date)
          GROUP BY i.id_producto
        )
 SELECT p.id_producto,
    p.stock_actual,
    p.stock_minimo,
    p.es_insumo,
    COALESCE(p.ingresos_base, 0::numeric) + COALESCE(sis.cant, 0::numeric) AS total,
    round((COALESCE(p.ingresos_base, 0::numeric) + COALESCE(sis.cant, 0::numeric)) / d.n, 4) AS promedio_diario,
    GREATEST(ceil(round((COALESCE(p.ingresos_base, 0::numeric) + COALESCE(sis.cant, 0::numeric)) / d.n, 4) * cfg.cob + p.stock_minimo - p.stock_actual), 0::numeric) AS sugerido
   FROM productos p
     LEFT JOIN sis ON sis.id_producto = p.id_producto
     CROSS JOIN dias d
     CROSS JOIN cfg
  WHERE NOT p.es_insumo;;

CREATE OR REPLACE VIEW public.v_comprobantes_lista AS
 SELECT c.id_comprobante,
    c.fecha_registro::date AS fecha_carga,
    c.fecha_comprobante,
    c.tipo_comprobante,
    c.numero_comprobante,
    pv.razon_social AS proveedor,
    c.subtotal,
    c.total_iva,
    COALESCE(c.perc_iibb, 0::numeric) AS perc_iibb,
    COALESCE(c.perc_iva, 0::numeric) AS perc_iva,
    c.total_percepciones,
    c.total_comprobante,
    c.estado,
    c.nota_revision,
    c.imagen_path,
    c.id_archivo_drive,
    c.cta_cte_aplicada_at IS NOT NULL AS cuenta_aplicada,
    c.imputa_stock,
    ( SELECT COALESCE(sum(i.precio_unitario * i.cantidad) - c.subtotal, 0::numeric) AS "coalesce"
           FROM items_compra i
          WHERE i.id_comprobante = c.id_comprobante) AS descuento,
    ( SELECT count(*) AS count
           FROM items_compra i
          WHERE i.id_comprobante = c.id_comprobante) AS items,
    ( SELECT count(*) AS count
           FROM movimientos_stock m
          WHERE m.referencia_id::text ~~ (('comprobante:'::text || c.id_comprobante) || ':item:%'::text)) AS items_ingresados,
    COALESCE(( SELECT max(a.fecha_registro) AS max
           FROM auditoria a
          WHERE a.descripcion ~~ (('%(id '::text || c.id_comprobante) || ')%'::text)), c.fecha_registro) AS ultima_modificacion
   FROM comprobantes_compra c
     JOIN proveedores pv ON pv.id_proveedor = c.id_proveedor;;

CREATE OR REPLACE VIEW public.v_costos_bajaron AS
 WITH docs AS (
         SELECT v_costos_comprobante.id_producto,
            'comprobante'::text AS fuente,
            v_costos_comprobante.numero_comprobante::text AS documento,
            v_costos_comprobante.proveedor::text AS proveedor,
            v_costos_comprobante.fecha_comprobante AS fecha,
            v_costos_comprobante.costo_comprobante AS costo,
            v_costos_comprobante.descuento_pct
           FROM v_costos_comprobante
        UNION ALL
        ( SELECT DISTINCT ON (h.id_producto) h.id_producto,
            'lista'::text AS text,
            h.numero_documento::text AS numero_documento,
            pv.razon_social::text AS razon_social,
            h.fecha_documento,
            h.precio_unitario,
            h.descuento_pct
           FROM historial_costos_producto h
             JOIN proveedores pv USING (id_proveedor)
          WHERE h.tipo_fuente::text = 'lista'::text
          ORDER BY h.id_producto, h.fecha_documento DESC, h.id_historial DESC)
        UNION ALL
        ( SELECT DISTINCT ON (hc.id_producto) hc.id_producto,
            'lista'::text AS text,
            substr(hc.origen_cambio::text, 7) AS substr,
            NULL::text AS text,
            hc.fecha_registro::date AS fecha_registro,
            hc.costo_nuevo,
            0::numeric AS "numeric"
           FROM historial_costos hc
          WHERE hc.origen_cambio::text ~~ 'LISTA %'::text AND NOT (EXISTS ( SELECT 1
                   FROM historial_costos_producto h2
                  WHERE h2.id_producto = hc.id_producto AND h2.tipo_fuente::text = 'lista'::text))
          ORDER BY hc.id_producto, hc.id_historial DESC)
        ), ultimo AS (
         SELECT DISTINCT ON (docs.id_producto) docs.id_producto,
            docs.fuente,
            docs.documento,
            docs.proveedor,
            docs.fecha,
            docs.costo,
            docs.descuento_pct
           FROM docs
          ORDER BY docs.id_producto, docs.fecha DESC, docs.fuente
        )
 SELECT u.id_producto,
    u.fuente,
    u.documento,
    u.proveedor,
    u.fecha,
    round(u.costo, 2) AS costo,
    x.actual::numeric(12,2) AS costo_actual,
    round((u.costo / x.actual - 1::numeric) * 100::numeric, 1) AS variacion_pct,
    u.descuento_pct
   FROM ultimo u
     JOIN precios pr USING (id_producto)
     JOIN productos p USING (id_producto)
     CROSS JOIN LATERAL ( SELECT
                CASE
                    WHEN u.fuente = 'comprobante'::text THEN round(COALESCE(p.costo_base, pr.costo_unitario, 0::numeric)::numeric(12,2) * (1::numeric - COALESCE(p.descuento_pct, 0::numeric) / 100::numeric), 2)
                    ELSE COALESCE(p.costo_base, pr.costo_unitario, 0::numeric)::numeric(12,2)
                END AS actual) x
  WHERE x.actual > 0::numeric AND u.costo > 0::numeric AND u.costo < (x.actual * 0.999) AND NOT (EXISTS ( SELECT 1
           FROM costos_baja_decision d
          WHERE d.id_producto = u.id_producto AND d.fecha_fuente = u.fecha AND d.costo_fuente = round(u.costo, 2)));;

CREATE OR REPLACE VIEW public.v_costos_comprobante AS
 SELECT DISTINCT ON (i.id_producto) i.id_producto,
    p.nombre,
    pv.razon_social AS proveedor,
    c.numero_comprobante,
    c.fecha_comprobante,
    c.id_comprobante,
    i.id_item,
    round(i.importe_total / NULLIF(i.cantidad, 0::numeric) / i.factor_unidad, 2) AS costo_comprobante,
    COALESCE(p.costo_base, pr.costo_unitario, 0::numeric) AS costo_actual,
    i.descuento_pct,
    COALESCE(p.costo_base, pr.costo_unitario, 0::numeric) AS costo_base,
    round(i.precio_unitario / COALESCE(NULLIF(i.factor_unidad, 0::numeric), 1::numeric), 2) AS costo_comprobante_bruto,
    round(COALESCE(p.costo_base, pr.costo_unitario, 0::numeric) * (1::numeric - COALESCE(p.descuento_pct, 0::numeric) / 100::numeric), 2) AS costo_actual_efectivo
   FROM items_compra i
     JOIN comprobantes_compra c USING (id_comprobante)
     JOIN proveedores pv ON pv.id_proveedor = c.id_proveedor
     JOIN productos p ON p.id_producto = i.id_producto
     LEFT JOIN precios pr ON pr.id_producto = i.id_producto
  WHERE c.estado::text = 'APROBADO'::text AND i.id_producto IS NOT NULL AND i.cantidad > 0::numeric AND i.importe_total > 0::numeric AND c.tipo_comprobante::text !~~* 'NOTA_%'::text AND (i.importe_total / i.cantidad) >= 5::numeric
  ORDER BY i.id_producto, c.fecha_comprobante DESC, i.id_item DESC;;

CREATE OR REPLACE VIEW public.v_costos_subieron AS
 WITH docs AS (
         SELECT v_costos_comprobante.id_producto,
            'comprobante'::text AS fuente,
            v_costos_comprobante.numero_comprobante::text AS documento,
            v_costos_comprobante.proveedor::text AS proveedor,
            v_costos_comprobante.fecha_comprobante AS fecha,
            v_costos_comprobante.costo_comprobante AS costo,
            v_costos_comprobante.descuento_pct
           FROM v_costos_comprobante
        UNION ALL
        ( SELECT DISTINCT ON (h.id_producto) h.id_producto,
            'lista'::text AS text,
            h.numero_documento::text AS numero_documento,
            pv.razon_social::text AS razon_social,
            h.fecha_documento,
            h.precio_unitario,
            h.descuento_pct
           FROM historial_costos_producto h
             JOIN proveedores pv USING (id_proveedor)
          WHERE h.tipo_fuente::text = 'lista'::text
          ORDER BY h.id_producto, h.fecha_documento DESC, h.id_historial DESC)
        ), ultimo AS (
         SELECT DISTINCT ON (docs.id_producto) docs.id_producto,
            docs.fuente,
            docs.documento,
            docs.proveedor,
            docs.fecha,
            docs.costo,
            docs.descuento_pct
           FROM docs
          ORDER BY docs.id_producto, docs.fecha DESC, docs.fuente
        )
 SELECT u.id_producto,
    u.fuente,
    u.documento,
    u.proveedor,
    u.fecha,
    round(u.costo, 2) AS costo,
    x.actual::numeric(12,2) AS costo_actual,
    round((u.costo / x.actual - 1::numeric) * 100::numeric, 1) AS variacion_pct,
    u.descuento_pct
   FROM ultimo u
     JOIN precios pr USING (id_producto)
     JOIN productos p USING (id_producto)
     CROSS JOIN LATERAL ( SELECT
                CASE
                    WHEN u.fuente = 'comprobante'::text THEN round(COALESCE(p.costo_base, pr.costo_unitario, 0::numeric)::numeric(12,2) * (1::numeric - COALESCE(p.descuento_pct, 0::numeric) / 100::numeric), 2)
                    ELSE COALESCE(p.costo_base, pr.costo_unitario, 0::numeric)::numeric(12,2)
                END AS actual) x
  WHERE x.actual > 0::numeric AND u.costo > (x.actual * 1.001) AND NOT (EXISTS ( SELECT 1
           FROM costos_baja_decision d
          WHERE d.id_producto = u.id_producto AND d.fecha_fuente = u.fecha AND d.costo_fuente = round(u.costo, 2)));;

CREATE OR REPLACE VIEW public.v_cuadre_cta_cte AS
 SELECT p.id_proveedor,
    p.razon_social,
    s.fecha_corte,
    s.saldo AS saldo_inicial,
    c.saldo_deuda AS saldo_guardado,
    saldo_cta_cte_calculado(p.id_proveedor) AS saldo_calculado,
    round(COALESCE(c.saldo_deuda, 0::numeric) - saldo_cta_cte_calculado(p.id_proveedor), 2) AS diferencia
   FROM proveedores p
     LEFT JOIN saldo_inicial_proveedor s USING (id_proveedor)
     LEFT JOIN cuentas_proveedor c USING (id_proveedor);;

CREATE OR REPLACE VIEW public.v_stock_bajo AS
 SELECT id_producto,
    nombre,
    codigo_interno,
    codigo_ean,
    imagen_url,
    stock_actual,
    stock_minimo
   FROM productos
  WHERE estado::text = 'ACTIVO'::text AND stock_minimo > 0::numeric AND stock_actual <= stock_minimo;;

CREATE OR REPLACE FUNCTION public._referido_pct()
 RETURNS numeric
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select coalesce((select nullif(valor, '')::numeric from configuracion where clave = 'referido_pct'), 10)
$function$;

CREATE OR REPLACE FUNCTION public._reposiciones_base()
 RETURNS TABLE(id_mascota integer, mascota text, especie text, id_producto integer, producto text, ultima_compra date, fecha_estimada date, dias_restantes integer, user_id uuid, cliente text, telefono text, ultimo_aviso date)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select m.id_mascota, m.nombre, m.especie, m.id_producto, p.nombre::text, uc.f, uc.f + m.dias_duracion,
         (uc.f + m.dias_duracion) - (now() at time zone 'America/Argentina/Buenos_Aires')::date,
         m.user_id, coalesce(c.nombre, pf.nombre)::text, coalesce(c.telefono, pf.telefono)::text, m.ultimo_aviso
  from mascotas_cliente m
  join productos p on p.id_producto = m.id_producto
  left join clientes c on c.user_id = m.user_id
  left join perfiles pf on pf.id = m.user_id
  cross join lateral (
    select coalesce((select max((v.fecha_venta at time zone 'UTC' at time zone 'America/Argentina/Buenos_Aires')::date)
                     from ventas v join items_venta i on i.id_venta = v.id_venta
                     where v.id_cliente = c.id_cliente and i.id_producto = m.id_producto and v.estado <> 'ANULADA'),
                    (m.creado_en at time zone 'America/Argentina/Buenos_Aires')::date) as f
  ) uc
$function$;

CREATE OR REPLACE FUNCTION public.actualizar_comprobante(p_id integer, p_upd jsonb, p_corrige boolean, p_cta boolean, p_stock boolean, p_usuario text, p_motivo text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  corr jsonb := '{}'::jsonb;
begin
  perform 1 from comprobantes_compra where id_comprobante = p_id;
  if not found then raise exception 'Comprobante inexistente'; end if;

  if p_corrige then
    corr := corregir_impacto_comprobante(p_id, p_cta, p_stock, p_usuario, p_motivo);
  end if;

  if p_upd is not null and p_upd <> '{}'::jsonb then
    update comprobantes_compra c set
      fecha_comprobante    = case when p_upd ? 'fecha_comprobante'    then (p_upd->>'fecha_comprobante')::date    else c.fecha_comprobante end,
      tipo_comprobante     = case when p_upd ? 'tipo_comprobante'     then p_upd->>'tipo_comprobante'             else c.tipo_comprobante end,
      numero_comprobante   = case when p_upd ? 'numero_comprobante'   then p_upd->>'numero_comprobante'           else c.numero_comprobante end,
      subtotal             = case when p_upd ? 'subtotal'             then (p_upd->>'subtotal')::numeric          else c.subtotal end,
      total_iva            = case when p_upd ? 'total_iva'            then (p_upd->>'total_iva')::numeric         else c.total_iva end,
      total_percepciones   = case when p_upd ? 'total_percepciones'   then (p_upd->>'total_percepciones')::numeric else c.total_percepciones end,
      total_comprobante    = case when p_upd ? 'total_comprobante'    then (p_upd->>'total_comprobante')::numeric else c.total_comprobante end,
      estado               = case when p_upd ? 'estado'               then p_upd->>'estado'                       else c.estado end,
      nota_revision        = case when p_upd ? 'nota_revision'        then p_upd->>'nota_revision'                else c.nota_revision end
    where c.id_comprobante = p_id;
  end if;

  return corr;
end $function$;

CREATE OR REPLACE FUNCTION public.aplicar_costos_comprobantes(p_productos integer[])
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  r record;
  v_user text;
  v_n int := 0;
  v_ant numeric;
  v_ant_d numeric;
  v_net numeric;
begin
  if not (public.es_admin() or public.tiene_permiso('productos.costos')) then raise exception 'No autorizado'; end if;
  select coalesce(nombre, auth.uid()::text) into v_user from perfiles where id = auth.uid();
  for r in
    select v.*,
           round(coalesce(p.costo_base, 0) * (1 - coalesce(p.descuento_pct, 0) / 100), 2) as neto_actual,
           coalesce(p.descuento_pct, 0) as descuento_producto
      from public.v_costos_comprobante v
      join public.productos p using (id_producto)
     where v.id_producto = any(p_productos)
  loop
    continue when coalesce(r.costo_comprobante_bruto, 0) <= 0 or coalesce(r.costo_comprobante, 0) <= 0;
    select nullif(costo_base, 0), descuento_pct into v_ant, v_ant_d from productos where id_producto = r.id_producto;
    if r.neto_actual = 0 or r.costo_comprobante > r.neto_actual then
      v_net := round(r.costo_comprobante / nullif(1 - coalesce(r.descuento_producto, 0) / 100, 0), 2);
      update productos
         set costo_base = coalesce(r.costo_comprobante_bruto, v_net),
             descuento_pct = case when coalesce(r.descuento_pct, 0) > 0 and coalesce(r.descuento_pct, 0) <= 40 then r.descuento_pct else descuento_pct end
       where id_producto = r.id_producto;
      perform recalcular_producto(r.id_producto);
      insert into historial_costos (id_producto, costo_anterior, costo_nuevo, origen_cambio, usuario_responsable)
        values (r.id_producto, v_ant, coalesce(r.costo_comprobante_bruto, v_net), 'COMPRA ' || r.numero_comprobante, v_user);
      v_n := v_n + 1;
    end if; -- igual o menor: si baja, se confirma desde v_costos_bajaron
  end loop;
  return v_n;
end $function$;

CREATE OR REPLACE FUNCTION public.aplicar_cta_cte(p_simular boolean DEFAULT true, p_id_comprobante integer DEFAULT NULL::integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare r record; v_saldo numeric; v_prov int := -1; v_user text; v_ya boolean; v_signo smallint; v_tipo_mov text;
  v_n int := 0; v_total numeric := 0; v_marcados int := 0; v_omit jsonb := '[]'::jsonb;
begin
  if not public.es_admin() then raise exception 'No autorizado'; end if;
  select coalesce(nombre, auth.uid()::text) into v_user from perfiles where id = auth.uid();
  for r in
    select c.* from comprobantes_compra c
    where c.estado = 'APROBADO' and coalesce(c.imputa_cta_cte,false) and c.cta_cte_aplicada_at is null
      and (p_id_comprobante is null or c.id_comprobante = p_id_comprobante)
    order by c.id_proveedor, c.fecha_comprobante, c.id_comprobante
  loop
    if r.id_proveedor <> v_prov then
      v_prov := r.id_proveedor;
      select coalesce((select saldo_deuda from cuentas_proveedor where id_proveedor = v_prov),
                      (select saldo_resultante from movimientos_cuenta_proveedor where id_proveedor = v_prov order by id_movimiento_cc desc limit 1), 0) into v_saldo;
      if not p_simular and not exists (select 1 from cuentas_proveedor where id_proveedor = v_prov) then
        insert into cuentas_proveedor (id_proveedor, saldo_deuda) values (v_prov, v_saldo);
      end if;
    end if;
    v_signo := public.signo_cta_cte_comprobante(r.id_proveedor, r.tipo_comprobante);
    if v_signo = 0 then
      v_omit := v_omit || jsonb_build_object('id_comprobante', r.id_comprobante, 'tipo', r.tipo_comprobante);
      continue;
    end if;
    v_ya := exists (select 1 from movimientos_cuenta_proveedor m where m.id_proveedor = r.id_proveedor and m.referencia_id = r.numero_comprobante);
    if v_ya then
      v_marcados := v_marcados + 1;
      if not p_simular then update comprobantes_compra set cta_cte_aplicada_at = now() where id_comprobante = r.id_comprobante; end if;
      continue;
    end if;
    v_tipo_mov := case when v_signo > 0 then 'DEBITO'
                       when r.tipo_comprobante in ('TRANSFERENCIA','PAGO') or r.tipo_comprobante like 'RECIBO%' then 'PAGO'
                       else 'CREDITO' end;
    v_saldo := v_saldo + v_signo * r.total_comprobante;
    v_n := v_n + 1;
    v_total := v_total + v_signo * r.total_comprobante;
    if not p_simular then
      insert into movimientos_cuenta_proveedor (id_proveedor, tipo, concepto, referencia_id, importe, saldo_resultante, usuario_responsable, fecha_operacion)
      values (r.id_proveedor, v_tipo_mov,
              case v_tipo_mov when 'PAGO' then 'Transferencias ' when 'CREDITO' then 'Nota de crédito ' else 'Comprobante ' end || r.numero_comprobante,
              r.numero_comprobante, r.total_comprobante, v_saldo, v_user, r.fecha_comprobante);
      update cuentas_proveedor set saldo_deuda = v_saldo, fecha_actualizacion = now() where id_proveedor = r.id_proveedor;
      update comprobantes_compra set cta_cte_aplicada_at = now(), signo_cta_cte = v_signo where id_comprobante = r.id_comprobante;
    end if;
  end loop;
  if not p_simular then
    insert into auditoria (modulo, accion, descripcion, usuario_responsable)
    values ('PROVEEDORES', 'APLICAR_CTA_CTE', v_n||' comprobantes aplicados, neto $'||v_total, v_user);
  end if;
  return jsonb_build_object('simulacion', p_simular, 'comprobantes', v_n, 'ya_estaban', v_marcados, 'deuda_neta', v_total, 'omitidos', v_omit);
end $function$;

CREATE OR REPLACE FUNCTION public.aplicar_ingresos_pendientes()
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare r record; v_n integer := 0; v_nuevo numeric; v_user text;
begin
  if not public.tiene_permiso('ingreso') then raise exception 'No autorizado'; end if;
  select coalesce(nombre, auth.uid()::text) into v_user from public.perfiles where id = auth.uid();
  for r in select * from public.ingresos_sin_confirmar order by id loop
    if exists (select 1 from public.productos where id_producto = r.id_producto and stock_confirmado_at is not null) then
      update public.productos set stock_actual = coalesce(stock_actual,0) + r.cantidad, fecha_actualizacion = now()
       where id_producto = r.id_producto returning stock_actual into v_nuevo;
      insert into public.movimientos_stock (id_producto, tipo_movimiento, cantidad, stock_resultante, origen, referencia_id, usuario_responsable)
      values (r.id_producto, 'ENTRADA', r.cantidad, v_nuevo, 'INGRESO', r.nota, coalesce(r.usuario, v_user));
      delete from public.ingresos_sin_confirmar where id = r.id;
      v_n := v_n + 1;
    end if;
  end loop;
  insert into public.auditoria (modulo, accion, descripcion, usuario_responsable)
  values ('STOCK','APLICAR_INGRESOS_PENDIENTES', v_n || ' ingresos en espera aplicados al stock.', v_user);
  return v_n;
end $function$;

CREATE OR REPLACE FUNCTION public.aprobar_comprobante(p_id integer, p_aprobar boolean, p_nota text DEFAULT NULL::text, p_sin_costo integer[] DEFAULT NULL::integer[])
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  c comprobantes_compra%rowtype;
  v_user text;
  v_nota text := nullif(trim(coalesce(p_nota, '')), '');
  v_cta text := 'sin_accion'; v_stk text := 'sin_accion'; v_cto text := 'sin_accion'; v_regla boolean;
  r record; prod record;
  v_marca text; v_cant numeric; v_nuevo numeric; v_ant numeric;
  v_cc jsonb := null;
  v_st_n int := 0; v_st_ya int := 0;
  v_co_n int := 0; v_bajas jsonb := '[]'::jsonb;
begin
  if not public.es_admin() then raise exception 'No autorizado'; end if;
  select * into c from comprobantes_compra where id_comprobante = p_id for update;
  if not found then raise exception 'Comprobante inexistente'; end if;
  if c.estado not in ('BORRADOR', 'CARGADO', 'REVISAR') then
    raise exception 'El comprobante ya está en estado %', c.estado;
  end if;
  select coalesce(nombre, auth.uid()::text) into v_user from perfiles where id = auth.uid();
  v_user := coalesce(v_user, 'admin');

  -- NO: no se aplica nada.
  if p_aprobar is not true then
    update comprobantes_compra set estado = 'REVISAR', nota_revision = coalesce(v_nota, nota_revision)
     where id_comprobante = p_id;
    insert into auditoria (modulo, accion, descripcion, usuario_responsable)
    values ('COMPRAS', 'APROBAR_NO', 'Comprobante ' || c.numero_comprobante || ' (id ' || p_id || '): Aprobar = NO, sin efectos', v_user);
    return jsonb_build_object('estado', 'REVISAR', 'aprobado', false);
  end if;

  -- Requeridos.
  if c.id_proveedor is null or c.tipo_comprobante is null or c.fecha_comprobante is null then
    raise exception 'Faltan requeridos: proveedor, tipo y fecha del comprobante';
  end if;
  if c.numero_comprobante is null or c.numero_comprobante ~ '^(BORRADOR|TRANSF)-' then
    raise exception 'Completá el número del comprobante antes de aprobar';
  end if;

  -- Regla proveedor + tipo: única fuente de efectos.
  select accion_cta_cte, accion_stock, accion_costo into v_cta, v_stk, v_cto
    from regla_impacto_proveedor where id_proveedor = c.id_proveedor and tipo_comprobante = c.tipo_comprobante;
  v_regla := found;
  if not v_regla then v_cta := 'sin_accion'; v_stk := 'sin_accion'; v_cto := 'sin_accion'; end if;

  if v_cta <> 'sin_accion' and not (coalesce(c.total_comprobante, 0) > 0) then
    raise exception 'Completá el total del comprobante: sin total no se imputa a la cuenta corriente';
  end if;
  if exists (select 1 from items_compra where id_comprobante = p_id and id_producto is null
              and coalesce(estado_coincidencia, '') not in ('CREAR_NUEVO', 'IGNORAR', 'DESCARTADO')) then
    raise exception 'El comprobante todavía tiene ítems sin vincular';
  end if;
  if v_stk <> 'sin_accion' and v_cta = 'sin_accion' and not exists (
       select 1 from items_compra where id_comprobante = p_id and id_producto is not null
          and coalesce(estado_coincidencia, '') not in ('IGNORAR', 'DESCARTADO')) then
    raise exception 'Para mover stock, el comprobante tiene que tener renglones vinculados a un producto';
  end if;

  update comprobantes_compra
     set estado = 'APROBADO',
         nota_revision = coalesce(v_nota, nota_revision),
         imputa_cta_cte = v_cta <> 'sin_accion',
         imputa_stock = v_stk <> 'sin_accion',
         imputa_costo = v_cto <> 'sin_accion',
         aprobado_por = v_user,
         fecha_aprobacion = now()
   where id_comprobante = p_id;

  -- 1) Cuenta corriente: el signo sale de la regla (signo_cta_cte_comprobante). Si ya estaba, solo se marca.
  if v_cta <> 'sin_accion' then
    v_cc := aplicar_cta_cte(false, p_id);
  end if;

  -- 2) Stock por ítem, con la marca comprobante:<id>:item:<id> para no aplicarlo dos veces
  --    (también respeta la marca vieja por comprobante: origen COMPRA, referencia_id = id).
  if v_stk <> 'sin_accion' then
    for r in
      select i.id_item, i.id_producto, i.cantidad, coalesce(nullif(i.factor_unidad, 0), 1) as factor
        from items_compra i
       where i.id_comprobante = p_id and i.id_producto is not null and i.cantidad > 0
         and coalesce(i.estado_coincidencia, '') not in ('IGNORAR', 'DESCARTADO')
       order by i.id_item
    loop
      v_marca := 'comprobante:' || p_id || ':item:' || r.id_item;
      if exists (select 1 from movimientos_stock where referencia_id = v_marca)
         or exists (select 1 from ingresos_sin_confirmar where nota = v_marca)
         or exists (select 1 from movimientos_stock where origen = 'COMPRA' and referencia_id = p_id::text and id_producto = r.id_producto) then
        v_st_ya := v_st_ya + 1;
        continue;
      end if;
      v_cant := r.cantidad * r.factor;
      if v_stk = 'suma' then
        perform ingresar_mercaderia(r.id_producto, v_cant, v_marca);
      else
        select * into prod from productos where id_producto = r.id_producto for update;
        v_nuevo := coalesce(prod.stock_actual, 0) - v_cant;
        update productos set stock_actual = v_nuevo, fecha_actualizacion = now() where id_producto = r.id_producto;
        insert into movimientos_stock (id_producto, tipo_movimiento, cantidad, stock_resultante, origen, referencia_id, usuario_responsable)
        values (r.id_producto, 'SALIDA', v_cant, v_nuevo, 'INGRESO', v_marca, v_user);
      end if;
      v_st_n := v_st_n + 1;
    end loop;
  end if;

  -- 3) Costo: X = precio del renglón / factor (sin descuento, sin IVA, sin percepciones). Solo si sube.
  if v_cto = 'suma' and c.tipo_comprobante !~~* 'NOTA_%' then
    for r in
      select distinct on (i.id_producto) i.id_producto,
             round(i.precio_unitario / coalesce(nullif(i.factor_unidad, 0), 1), 2) as x_bruto,
             round((1 - i.importe_total / nullif(i.precio_unitario * i.cantidad, 0)) * 100, 2) as d_pct
        from items_compra i
       where i.id_comprobante = p_id and i.id_producto is not null and i.cantidad > 0
         and i.importe_total > 0 and i.precio_unitario > 0 and i.importe_total / i.cantidad >= 5
         and coalesce(i.estado_coincidencia, '') not in ('IGNORAR', 'DESCARTADO')
         and not (i.id_producto = any(coalesce(p_sin_costo, '{}'::integer[])))
       order by i.id_producto, i.id_item desc
    loop
      select nullif(costo_base, 0) into v_ant from productos where id_producto = r.id_producto;
      if v_ant is null or r.x_bruto > v_ant then
        update productos
           set costo_base = r.x_bruto,
               descuento_pct = case when coalesce(r.d_pct, 0) > 0 and r.d_pct <= 40 then r.d_pct else descuento_pct end
         where id_producto = r.id_producto;
        perform recalcular_producto(r.id_producto);
        insert into historial_costos (id_producto, costo_anterior, costo_nuevo, origen_cambio, usuario_responsable)
        values (r.id_producto, coalesce(v_ant, 0), r.x_bruto, 'COMPRA ' || c.numero_comprobante, v_user);
        v_co_n := v_co_n + 1;
      elsif r.x_bruto < v_ant then
        v_bajas := v_bajas || jsonb_build_object('id_producto', r.id_producto, 'actual', v_ant, 'comprobante', r.x_bruto);
      end if;
    end loop;
    -- jsonb, no timestamp.
    update comprobantes_compra
       set confirmacion_costos = jsonb_build_object('aplicado', true, 'fecha', now(), 'usuario', v_user,
                                                    'productos', v_co_n, 'bajas', jsonb_array_length(v_bajas))
     where id_comprobante = p_id;
  end if;

  insert into auditoria (modulo, accion, descripcion, usuario_responsable, datos_anteriores, datos_nuevos)
  values ('COMPRAS', 'APROBAR_COMPROBANTE',
          'Comprobante ' || c.numero_comprobante || ' (id ' || p_id || ') aprobado (aprobar_comprobante)', v_user,
          jsonb_build_object('estado', c.estado),
          jsonb_build_object('estado', 'APROBADO', 'regla', v_regla, 'cta_cte', v_cta, 'stock', v_stk, 'costo', v_cto,
                             'stock_aplicados', v_st_n, 'stock_ya', v_st_ya, 'costos', v_co_n, 'bajas', jsonb_array_length(v_bajas)));

  return jsonb_build_object(
    'estado', 'APROBADO', 'aprobado', true, 'regla', v_regla,
    'accion_cta_cte', v_cta, 'accion_stock', v_stk, 'accion_costo', v_cto,
    'cta_cte', v_cc,
    'stock_aplicados', v_st_n, 'stock_ya_estaban', v_st_ya,
    'costos_aplicados', v_co_n, 'bajas', v_bajas);
end $function$;

CREATE OR REPLACE FUNCTION public.archivar_pedido(p_id_venta integer, p_en_registro boolean)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if not public.tiene_permiso('pedidos') then raise exception 'No autorizado'; end if;
  update public.ventas set en_registro = p_en_registro where id_venta = p_id_venta and canal = 'WEB';
  if not found then raise exception 'Pedido inexistente'; end if;
end $function$;

CREATE OR REPLACE FUNCTION public.borrar_comprobante(p_id integer, p_usuario text)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  c comprobantes_compra%rowtype; m record; st record; v_previa jsonb; v_items jsonb; v_stock numeric;
begin
  select * into c from comprobantes_compra where id_comprobante = p_id for update;
  if not found then raise exception 'Comprobante % no existe', p_id; end if;
  -- Bloquea los productos antes de calcular, para que el stock no cambie en el medio.
  perform 1 from productos where id_producto in (select t.id_producto from comprobante_stock(p_id) t)
    order by id_producto for update;
  v_previa := borrar_comprobante_previa(p_id);
  if v_previa ->> 'bloqueo' is not null then raise exception '%', v_previa ->> 'bloqueo'; end if;
  select coalesce(jsonb_agg(to_jsonb(i) order by i.id_item), '[]'::jsonb) into v_items from items_compra i where i.id_comprobante = p_id;

  -- Stock: un movimiento inverso por producto (queda referenciado al id del comprobante).
  for st in select * from comprobante_stock(p_id) t where t.neto <> 0 loop
    update productos set stock_actual = coalesce(stock_actual, 0) - st.neto, fecha_actualizacion = now()
     where id_producto = st.id_producto returning stock_actual into v_stock;
    insert into movimientos_stock (id_producto, tipo_movimiento, cantidad, stock_resultante, origen, referencia_id, usuario_responsable)
    values (st.id_producto, case when st.neto > 0 then 'SALIDA' else 'ENTRADA' end, abs(st.neto), v_stock,
            'REVERSA_COMPRA', p_id::text, left(p_usuario, 150));
  end loop;
  -- Lo que estaba en espera nunca entró al stock: se quita para que no entre después.
  delete from ingresos_sin_confirmar where nota like 'comprobante:' || p_id::text || ':item:%';

  -- Cuenta corriente: sólo los movimientos propios; los pagos cargados a mano se conservan.
  for m in
    select mv.*, t.efecto from comprobante_movimientos_cc(c.id_proveedor, c.numero_comprobante) t
      join movimientos_cuenta_proveedor mv on mv.id_movimiento_cc = t.id_movimiento_cc
     where t.clase = 'propio' order by mv.id_movimiento_cc desc
  loop
    update movimientos_cuenta_proveedor set saldo_resultante = saldo_resultante - m.efecto
     where id_proveedor = m.id_proveedor and id_movimiento_cc > m.id_movimiento_cc;
    insert into cuentas_proveedor (id_proveedor, saldo_deuda) values (m.id_proveedor, 0) on conflict (id_proveedor) do nothing;
    update cuentas_proveedor set saldo_deuda = saldo_deuda - m.efecto, fecha_actualizacion = now() where id_proveedor = m.id_proveedor;
    update archivos_procesados set id_movimiento_cc = null where id_movimiento_cc = m.id_movimiento_cc;
    delete from movimientos_cuenta_proveedor where id_movimiento_cc = m.id_movimiento_cc;
  end loop;

  delete from avisos where id_comprobante = p_id;
  update archivos_procesados set id_comprobante = null, estado = 'revision' where id_comprobante = p_id;
  insert into auditoria (modulo, accion, descripcion, usuario_responsable, datos_anteriores, datos_nuevos)
  values ('comprobantes', 'BORRAR',
          'Comprobante ' || c.numero_comprobante || ' borrado (' || (v_previa ->> 'movimientos_cc') || ' mov. cta cte y '
            || (v_previa ->> 'movimientos_stock') || ' mov. de stock revertidos)',
          left(p_usuario, 150), to_jsonb(c) || jsonb_build_object('items', v_items), v_previa);
  delete from items_compra where id_comprobante = p_id;
  delete from comprobantes_compra where id_comprobante = p_id;
  return 'ok';
end $function$;

CREATE OR REPLACE FUNCTION public.borrar_comprobante_previa(p_id integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  c comprobantes_compra%rowtype;
  v_propios int; v_pagos int; v_dudosos int; v_efecto numeric; v_deuda numeric;
  v_stock jsonb; v_movs int; v_pend int; v_negativos text; v_sobreventa boolean;
  v_bloqueo text; v_aviso text;
begin
  select * into c from comprobantes_compra where id_comprobante = p_id;
  if not found then raise exception 'Comprobante % no existe', p_id; end if;

  select count(*) filter (where t.clase = 'propio'), count(*) filter (where t.clase = 'pago'),
         count(*) filter (where t.clase = 'dudoso'), coalesce(sum(t.efecto) filter (where t.clase = 'propio'), 0)
    into v_propios, v_pagos, v_dudosos, v_efecto
    from comprobante_movimientos_cc(c.id_proveedor, c.numero_comprobante) t;
  select coalesce((select saldo_deuda from cuentas_proveedor where id_proveedor = c.id_proveedor), 0) into v_deuda;

  select coalesce(jsonb_agg(jsonb_build_object(
           'id_producto', t.id_producto, 'nombre', p.nombre, 'cambio', -t.neto, 'en_espera', t.pendiente,
           'stock_actual', p.stock_actual, 'stock_final', p.stock_actual - t.neto, 'contado_despues', t.contado_despues)
           order by p.nombre), '[]'::jsonb),
         count(*) filter (where t.neto <> 0), coalesce(sum(t.filas_pendientes), 0),
         string_agg(p.nombre, ', ') filter (where t.neto > 0 and p.stock_actual - t.neto < 0)
    into v_stock, v_movs, v_pend, v_negativos
    from comprobante_stock(p_id) t join productos p on p.id_producto = t.id_producto
   where t.neto <> 0 or t.pendiente <> 0;

  select coalesce((select lower(valor) <> 'false' from configuracion where clave = 'allow_overselling'), true) into v_sobreventa;

  if (v_propios > 0 or v_dudosos > 0) and exists (select 1 from comprobantes_compra o where o.id_comprobante <> p_id
        and o.id_proveedor = c.id_proveedor and o.numero_comprobante = c.numero_comprobante) then
    v_bloqueo := 'Hay otro comprobante del mismo proveedor con este número: no se puede saber qué movimiento de cuenta corriente es de cada uno.';
  elsif v_dudosos > 0 then
    v_bloqueo := 'La cuenta corriente tiene movimientos con este número que no se pueden identificar (anulados, en revisión o reversas a mano). Revisalos en la cuenta del proveedor.';
  elsif not v_sobreventa and v_negativos is not null then
    v_bloqueo := 'Quedaría stock negativo y la venta en negativo está desactivada: ' || v_negativos;
  end if;
  if c.cta_cte_aplicada_at is not null and v_propios = 0 then
    v_aviso := 'Figura en la cuenta corriente pero no se encontró su movimiento: la deuda no cambia. Revisala.';
  elsif v_propios > 1 then
    v_aviso := 'Se van a borrar ' || v_propios || ' movimientos de cuenta corriente con este número: revisalos en la cuenta del proveedor (alguno puede ser un pago cargado aparte).';
  elsif c.cta_cte_aplicada_at is null and v_propios = 1 then
    v_aviso := 'El comprobante no figura como aplicado en la cuenta corriente, pero hay un movimiento con su número que se va a borrar: revisalo en la cuenta del proveedor.';
  end if;

  return jsonb_build_object(
    'numero', c.numero_comprobante, 'tipo', c.tipo_comprobante, 'total', c.total_comprobante,
    'deuda_actual', v_deuda, 'deuda_cambio', -v_efecto, 'deuda_final', v_deuda - v_efecto,
    'movimientos_cc', v_propios, 'pagos_conservados', v_pagos,
    'movimientos_stock', v_movs, 'ingresos_en_espera', v_pend, 'stock', v_stock,
    'costos_aplicados', coalesce((c.confirmacion_costos ->> 'aplicado')::boolean, false),
    'bloqueo', v_bloqueo, 'aviso', v_aviso);
end $function$;

CREATE OR REPLACE FUNCTION public.borrar_pedido(p_id_venta integer)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare v record; it record; v_user text; v_nuevo numeric;
begin
  if not public.tiene_permiso('pedidos') then raise exception 'No autorizado'; end if;
  select * into v from public.ventas where id_venta = p_id_venta and canal = 'WEB' for update;
  if not found then raise exception 'Pedido inexistente'; end if;
  if v.estado not in ('PENDIENTE', 'ANULADA') then
    raise exception 'Solo se borran pedidos pendientes o anulados. Un pedido % se mueve al registro.', v.estado;
  end if;
  if exists (select 1 from public.pagos where id_venta = v.id_venta) then
    raise exception 'El pedido tiene pagos registrados: se mueve al registro, no se borra.';
  end if;
  select coalesce(nombre, auth.uid()::text) into v_user from public.perfiles where id = auth.uid();

  if v.estado = 'PENDIENTE' then
    for it in select id_producto, cantidad from public.items_venta where id_venta = v.id_venta loop
      update public.productos set stock_actual = stock_actual + it.cantidad, fecha_actualizacion = now()
        where id_producto = it.id_producto returning stock_actual into v_nuevo;
      insert into public.movimientos_stock (id_producto, tipo_movimiento, cantidad, stock_resultante, origen, referencia_id, usuario_responsable)
      values (it.id_producto, 'ENTRADA', it.cantidad, v_nuevo, 'BORRADO_PEDIDO', v.id_venta::text, v_user);
    end loop;
  end if;

  delete from public.items_venta where id_venta = v.id_venta;
  delete from public.ventas where id_venta = v.id_venta;
end $function$;

CREATE OR REPLACE FUNCTION public.calc_imputa_cta_cte()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
declare rg record;
begin
  if tg_op = 'UPDATE'
     and new.tipo_comprobante is not distinct from old.tipo_comprobante
     and new.id_proveedor is not distinct from old.id_proveedor then
    return new;
  end if;
  select accion_cta_cte, accion_stock, accion_costo into rg
    from regla_impacto_proveedor
   where id_proveedor = new.id_proveedor and tipo_comprobante = new.tipo_comprobante;
  if found then
    new.imputa_cta_cte := rg.accion_cta_cte <> 'sin_accion';
    new.imputa_stock   := rg.accion_stock   <> 'sin_accion';
    new.imputa_costo   := rg.accion_costo   <> 'sin_accion';
  else
    new.imputa_cta_cte := false;
    new.imputa_stock   := false;
    new.imputa_costo   := false;
  end if;
  return new;
end $function$;

CREATE OR REPLACE FUNCTION public.cambiar_estado_pedido(p_id_venta integer, p_estado text, p_motivo text DEFAULT NULL::text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare v record; it record; v_user text; v_nuevo numeric;
begin
  if not public.tiene_permiso('pedidos') then raise exception 'No autorizado'; end if;
  select * into v from public.ventas where id_venta = p_id_venta and canal = 'WEB' for update;
  if not found then raise exception 'Pedido inexistente'; end if;
  select coalesce(nombre, auth.uid()::text) into v_user from public.perfiles where id = auth.uid();

  if p_estado = 'PAGADA' and v.estado = 'PENDIENTE' then
    if v.id_medio_pedido is not null then
      insert into public.pagos (id_venta, id_medio, monto) values (v.id_venta, v.id_medio_pedido, v.total);
    end if;
    update public.ventas set estado = 'PAGADA' where id_venta = v.id_venta;
  elsif p_estado = 'ENTREGADA' and v.estado in ('PENDIENTE','PAGADA') then
    update public.ventas set estado = 'ENTREGADA' where id_venta = v.id_venta;
  elsif p_estado = 'ANULADA' and v.estado in ('PENDIENTE','PAGADA') then
    for it in select id_producto, cantidad from public.items_venta where id_venta = v.id_venta loop
      update public.productos set stock_actual = stock_actual + it.cantidad, fecha_actualizacion = now()
        where id_producto = it.id_producto returning stock_actual into v_nuevo;
      insert into public.movimientos_stock (id_producto, tipo_movimiento, cantidad, stock_resultante, origen, referencia_id, usuario_responsable)
      values (it.id_producto, 'ENTRADA', it.cantidad, v_nuevo, 'ANULACION_PEDIDO', v.id_venta::text, v_user);
    end loop;
    update public.ventas set estado = 'ANULADA', motivo_anulacion = nullif(trim(p_motivo),'') where id_venta = v.id_venta;
  else
    raise exception 'No se puede pasar de % a %', v.estado, p_estado;
  end if;
end $function$;

CREATE OR REPLACE FUNCTION public.cargar_comprobante_compra(p jsonb)
 RETURNS integer
 LANGUAGE plpgsql
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
declare
  v_comp integer;
  v_item jsonb;
  v_prod integer;
  v_costo_ant numeric;
  v_saldo numeric;
  v_sum numeric := 0;
  v_prov integer := (p->>'id_proveedor')::integer;
  v_num text := p->>'numero';
  v_tipo text := coalesce(p->>'tipo_comprobante', 'FACTURA');
  v_usuario text := coalesce(p->>'usuario', 'Ly');
  v_fecha date := (p->>'fecha')::date;
  v_total numeric := (p->>'total')::numeric;
  v_subtotal numeric := (p->>'subtotal')::numeric;
  v_iva numeric := coalesce((p->>'iva')::numeric, 0);
  v_perc numeric := coalesce((p->>'percepciones')::numeric, 0);
  v_precio numeric;
  v_tol numeric := greatest(1, v_total * 0.001);
begin
  if exists (select 1 from comprobantes_compra where id_proveedor = v_prov and tipo_comprobante = v_tipo and numero_comprobante = v_num) then
    raise exception 'DUPLICADO: el comprobante % ya fue cargado', v_num;
  end if;
  if abs(v_subtotal + v_iva + v_perc - v_total) > v_tol then
    raise exception 'TOTAL NO CUADRA: subtotal+iva+percepciones=% vs total=%', v_subtotal + v_iva + v_perc, v_total;
  end if;
  for v_item in select * from jsonb_array_elements(p->'items') loop
    if (v_item->>'id_producto') is null then
      raise exception 'ITEM SIN PRODUCTO: %', v_item->>'descripcion_original';
    end if;
    v_sum := v_sum + (v_item->>'importe_total')::numeric;
  end loop;
  if abs(v_sum - v_subtotal) > v_tol then
    raise exception 'ITEMS NO SUMAN EL SUBTOTAL: items=% subtotal=%', v_sum, v_subtotal;
  end if;

  insert into comprobantes_compra (id_proveedor, tipo_comprobante, numero_comprobante, fecha_comprobante, subtotal, total_iva, total_percepciones, total_comprobante, estado, usuario_responsable)
  values (v_prov, v_tipo, v_num, v_fecha, v_subtotal, v_iva, v_perc, v_total, 'CARGADO', v_usuario)
  returning id_comprobante into v_comp;

  for v_item in select * from jsonb_array_elements(p->'items') loop
    v_prod := (v_item->>'id_producto')::integer;
    v_precio := (v_item->>'precio_unitario')::numeric;

    insert into items_compra (id_comprobante, id_producto, codigo_proveedor, descripcion_original, cantidad, precio_unitario, descuento_pct, importe_total, estado_coincidencia)
    values (v_comp, v_prod, v_item->>'codigo_proveedor', v_item->>'descripcion_original', (v_item->>'cantidad')::numeric, v_precio, coalesce((v_item->>'descuento_pct')::numeric, 0), (v_item->>'importe_total')::numeric, 'MANUAL');

    update productos set stock_actual = stock_actual + (v_item->>'cantidad')::numeric, fecha_actualizacion = now(), usuario_actualizacion = v_usuario
    where id_producto = v_prod;

    select costo_unitario into v_costo_ant from precios where id_producto = v_prod;
    if not found then
      insert into precios (id_producto, costo_unitario, fecha_actualizacion) values (v_prod, v_precio, now());
      v_costo_ant := 0;
    else
      update precios set costo_unitario = v_precio, fecha_actualizacion = now() where id_producto = v_prod;
    end if;
    if v_costo_ant <> v_precio then
      insert into historial_costos (id_producto, costo_anterior, costo_nuevo, origen_cambio, usuario_responsable)
      values (v_prod, v_costo_ant, v_precio, 'COMPRA ' || v_num, v_usuario);
    end if;

    insert into alias_producto_proveedor (id_proveedor, descripcion_original, id_producto, usuario_responsable)
    values (v_prov, v_item->>'descripcion_original', v_prod, v_usuario)
    on conflict (id_proveedor, descripcion_original) do nothing;
  end loop;

  select coalesce((select saldo_resultante from movimientos_cuenta_proveedor where id_proveedor = v_prov order by fecha_registro desc, id_movimiento_cc desc limit 1), 0) into v_saldo;
  insert into movimientos_cuenta_proveedor (id_proveedor, tipo, concepto, referencia_id, importe, saldo_resultante, usuario_responsable, fecha_operacion, fecha_registro)
  values (v_prov, 'DEBITO', 'Factura ' || v_num, v_num, v_total, v_saldo + v_total, v_usuario, v_fecha, now());

  insert into archivos_procesados (id_archivo_drive, nombre, tipo_documento, numero_comprobante, fecha_documento, estado, id_proveedor, id_comprobante)
  values (p->>'archivo_drive_id', p->>'archivo_nombre', 'factura', v_num, v_fecha, 'procesado', v_prov, v_comp)
  on conflict (id_archivo_drive) do update set estado = 'procesado', id_comprobante = excluded.id_comprobante, id_proveedor = excluded.id_proveedor, numero_comprobante = excluded.numero_comprobante;

  return v_comp;
end;
$function$;

CREATE OR REPLACE FUNCTION public.cargar_comprobante_json(p_file text, p_nombre text, x jsonb, p_usuario text DEFAULT 'carga-claude'::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
DECLARE
  v_prev text; v_tipo_doc text; v_num text; v_fecha date; v_cuit text; v_rs text;
  v_prov bigint; v_tipo text; v_dup bigint; v_comp bigint; v_sub numeric; v_suma numeric; v_cuadra boolean;
  v_items int := 0; v_sin int := 0; it jsonb; v_idprod bigint; m text[];
  -- CC
  v_total_cc   numeric;
  v_saldo_prev numeric;
  v_saldo_cc   numeric;
BEGIN
  SELECT estado INTO v_prev FROM archivos_procesados WHERE id_archivo_drive = p_file;
  IF v_prev IS NOT NULL AND v_prev NOT IN ('pendiente','revision') THEN
    RETURN jsonb_build_object('estado','ya_registrado','detalle',v_prev);
  END IF;

  v_tipo_doc := coalesce(x->>'tipo_documento','otro');
  IF v_tipo_doc NOT IN ('factura','pago','remito','no_valido','otro') THEN v_tipo_doc := 'otro'; END IF;
  m := regexp_match(coalesce(x->>'numero',''), '(\d{1,5})\D+(\d{1,8})');
  v_num  := CASE WHEN m IS NULL THEN nullif(x->>'numero','') ELSE lpad(m[1],4,'0')||'-'||lpad(m[2],8,'0') END;
  v_fecha := CASE WHEN coalesce(x->>'fecha','') ~ '^\d{4}-\d{2}-\d{2}$' THEN (x->>'fecha')::date END;
  v_cuit := regexp_replace(coalesce(x#>>'{proveedor,cuit}',''), '\D', '', 'g');
  v_rs   := nullif(x#>>'{proveedor,razon_social}','');

  IF v_tipo_doc <> 'factura' OR v_num IS NULL OR v_fecha IS NULL OR (v_rs IS NULL AND v_cuit = '') THEN
    INSERT INTO archivos_procesados(id_archivo_drive,nombre,tipo_documento,numero_comprobante,fecha_documento,estado)
    VALUES (p_file,p_nombre,v_tipo_doc,v_num,v_fecha,'revision')
    ON CONFLICT (id_archivo_drive) DO UPDATE SET nombre=EXCLUDED.nombre,tipo_documento=EXCLUDED.tipo_documento,
      numero_comprobante=EXCLUDED.numero_comprobante,fecha_documento=EXCLUDED.fecha_documento,estado='revision';
    RETURN jsonb_build_object('estado','revision');
  END IF;

  IF v_cuit <> '' THEN
    SELECT id_proveedor INTO v_prov FROM proveedores WHERE regexp_replace(coalesce(cuit,''),'\D','','g') = v_cuit LIMIT 1;
  END IF;
  IF v_prov IS NULL AND v_rs IS NOT NULL THEN
    SELECT id_proveedor INTO v_prov FROM proveedores WHERE razon_social ILIKE v_rs LIMIT 1;
  END IF;
  IF v_prov IS NULL THEN
    INSERT INTO proveedores(razon_social,cuit,estado)
    VALUES (coalesce(v_rs,'CUIT '||v_cuit),
            CASE WHEN length(v_cuit)=11 THEN substr(v_cuit,1,2)||'-'||substr(v_cuit,3,8)||'-'||substr(v_cuit,11) END,'ACTIVO')
    RETURNING id_proveedor INTO v_prov;
  END IF;

  v_tipo := upper(coalesce(x->>'tipo_comprobante','OTRO'));
  SELECT id_comprobante INTO v_dup FROM comprobantes_compra
   WHERE id_proveedor=v_prov AND tipo_comprobante=v_tipo AND numero_comprobante=v_num LIMIT 1;
  IF v_dup IS NOT NULL THEN
    INSERT INTO archivos_procesados(id_archivo_drive,nombre,tipo_documento,numero_comprobante,fecha_documento,estado,id_proveedor,id_comprobante)
    VALUES (p_file,p_nombre,v_tipo_doc,v_num,v_fecha,'revision',v_prov,v_dup)
    ON CONFLICT (id_archivo_drive) DO UPDATE SET estado='revision',id_proveedor=v_prov,id_comprobante=v_dup;
    RETURN jsonb_build_object('estado','duplicado','id_comprobante',v_dup);
  END IF;

  v_sub := nullif(x->>'subtotal','')::numeric;
  INSERT INTO comprobantes_compra(id_proveedor,tipo_comprobante,numero_comprobante,fecha_comprobante,subtotal,total_iva,
    total_percepciones,total_comprobante,estado,usuario_responsable)
  VALUES (v_prov,v_tipo,v_num,v_fecha,v_sub,nullif(x->>'iva','')::numeric,nullif(x->>'percepciones','')::numeric,
    nullif(x->>'total','')::numeric,'CARGADO',p_usuario)
  RETURNING id_comprobante INTO v_comp;

  FOR it IN SELECT * FROM jsonb_array_elements(coalesce(x->'items','[]'::jsonb)) LOOP
    CONTINUE WHEN coalesce(it->>'descripcion','') = '';
    v_idprod := null;
    SELECT id_producto INTO v_idprod FROM alias_producto_proveedor
     WHERE id_proveedor=v_prov AND lower(regexp_replace(trim(descripcion_original),'\s+',' ','g')) = lower(regexp_replace(trim(it->>'descripcion'),'\s+',' ','g')) LIMIT 1;
    INSERT INTO items_compra(id_comprobante,id_producto,codigo_proveedor,descripcion_original,cantidad,precio_unitario,
      descuento_pct,importe_total,estado_coincidencia)
    VALUES (v_comp,v_idprod,nullif(it->>'codigo',''),it->>'descripcion',coalesce(nullif(it->>'cantidad','')::numeric,0),
      coalesce(nullif(it->>'precio_unitario','')::numeric,0),nullif(it->>'descuento_pct','')::numeric,
      coalesce(nullif(it->>'importe','')::numeric,0),CASE WHEN v_idprod IS NULL THEN 'SIN_COINCIDENCIA' ELSE 'COINCIDE' END);
    v_items := v_items + 1;
    IF v_idprod IS NULL THEN v_sin := v_sin + 1; END IF;
  END LOOP;

  SELECT coalesce(sum(importe_total),0) INTO v_suma FROM items_compra WHERE id_comprobante=v_comp;
  v_cuadra := coalesce(v_sub,0) > 0 AND abs(v_suma - v_sub)/v_sub <= 0.03;
  IF NOT v_cuadra THEN UPDATE comprobantes_compra SET estado='REVISAR' WHERE id_comprobante=v_comp; END IF;

  INSERT INTO archivos_procesados(id_archivo_drive,nombre,tipo_documento,numero_comprobante,fecha_documento,estado,id_proveedor,id_comprobante)
  VALUES (p_file,p_nombre,v_tipo_doc,v_num,v_fecha,'procesado',v_prov,v_comp)
  ON CONFLICT (id_archivo_drive) DO UPDATE SET nombre=EXCLUDED.nombre,tipo_documento=EXCLUDED.tipo_documento,
    numero_comprobante=EXCLUDED.numero_comprobante,fecha_documento=EXCLUDED.fecha_documento,estado='procesado',
    id_proveedor=v_prov,id_comprobante=v_comp;

  -- ── IMPACTO EN CUENTA CORRIENTE ──────────────────────────────────────────
  -- Solo facturas con total válido; verificar que no haya DEBITO ya registrado
  -- (guard para idempotencia si la función se llama dos veces por error).
  v_total_cc := nullif(x->>'total','')::numeric;
  IF v_total_cc IS NOT NULL AND v_total_cc > 0 THEN
    IF NOT EXISTS (
      SELECT 1 FROM movimientos_cuenta_proveedor
       WHERE id_proveedor = v_prov AND referencia_id = v_num AND tipo = 'DEBITO'
    ) THEN
      SELECT coalesce(
        (SELECT saldo_resultante FROM movimientos_cuenta_proveedor
          WHERE id_proveedor = v_prov
          ORDER BY fecha_registro DESC, id_movimiento_cc DESC LIMIT 1), 0
      ) INTO v_saldo_prev;

      v_saldo_cc := v_saldo_prev + v_total_cc;

      INSERT INTO movimientos_cuenta_proveedor
        (id_proveedor, tipo, concepto, referencia_id, importe, saldo_resultante,
         usuario_responsable, fecha_operacion, fecha_registro)
      VALUES
        (v_prov, 'DEBITO', 'Factura ' || v_num, v_num, v_total_cc, v_saldo_cc,
         p_usuario, v_fecha, now());

      INSERT INTO cuentas_proveedor (id_proveedor, saldo_deuda, fecha_actualizacion)
      VALUES (v_prov, v_saldo_cc, now())
      ON CONFLICT (id_proveedor) DO UPDATE
        SET saldo_deuda = v_saldo_cc, fecha_actualizacion = now();

      UPDATE comprobantes_compra
         SET cta_cte_aplicada_at = now()
       WHERE id_comprobante = v_comp;
    END IF;
  END IF;
  -- ── FIN IMPACTO CC ───────────────────────────────────────────────────────

  RETURN jsonb_build_object('estado','procesado','id_comprobante',v_comp,'id_proveedor',v_prov,
    'items',v_items,'cuadra',v_cuadra,'sin_coincidencia',v_sin);
END
$function$;

CREATE OR REPLACE FUNCTION public.cargar_comprobante_json_nuevo(p_file text, p_nombre text, x jsonb, p_usuario text DEFAULT 'carga-ciclo-nuevo'::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_prev text; v_tipo_doc text; v_num text; v_fecha date; v_cuit text; v_rs text;
  v_prov bigint; v_tipo text; v_dup bigint; v_comp bigint; v_sub numeric; v_suma numeric; v_cuadra boolean;
  v_items int := 0; v_sin int := 0; it jsonb; v_idprod bigint; m text[];
begin
  select estado into v_prev from archivos_procesados_nuevo where id_archivo_drive = p_file;
  if v_prev is not null and v_prev not in ('pendiente','revision') then
    return jsonb_build_object('estado','ya_registrado','detalle',v_prev);
  end if;

  v_tipo_doc := coalesce(x->>'tipo_documento','otro');
  if v_tipo_doc not in ('factura','pago','remito','no_valido','otro') then v_tipo_doc := 'otro'; end if;
  m := regexp_match(coalesce(x->>'numero',''), '(\d{1,5})\D+(\d{1,8})');
  v_num := case when m is null then nullif(x->>'numero','') else lpad(m[1],4,'0')||'-'||lpad(m[2],8,'0') end;
  v_fecha := case when coalesce(x->>'fecha','') ~ '^\d{4}-\d{2}-\d{2}$' then (x->>'fecha')::date end;
  v_cuit := regexp_replace(coalesce(x#>>'{proveedor,cuit}',''), '\D', '', 'g');
  v_rs := nullif(x#>>'{proveedor,razon_social}','');

  if v_tipo_doc <> 'factura' or v_num is null or v_fecha is null or (v_rs is null and v_cuit = '') then
    insert into archivos_procesados_nuevo(id_archivo_drive,nombre,tipo_documento,numero_comprobante,fecha_documento,estado)
    values (p_file,p_nombre,v_tipo_doc,v_num,v_fecha,'revision')
    on conflict (id_archivo_drive) do update set nombre=excluded.nombre,tipo_documento=excluded.tipo_documento,
      numero_comprobante=excluded.numero_comprobante,fecha_documento=excluded.fecha_documento,estado='revision';
    return jsonb_build_object('estado','revision');
  end if;

  if v_cuit <> '' then
    select id_proveedor into v_prov from proveedores_nuevo where regexp_replace(coalesce(cuit,''),'\D','','g') = v_cuit limit 1;
  end if;
  if v_prov is null and v_rs is not null then
    select id_proveedor into v_prov from proveedores_nuevo where razon_social ilike v_rs limit 1;
  end if;
  if v_prov is null then
    insert into proveedores_nuevo(razon_social,cuit,estado)
    values (coalesce(v_rs,'CUIT '||v_cuit),
            case when length(v_cuit)=11 then substr(v_cuit,1,2)||'-'||substr(v_cuit,3,8)||'-'||substr(v_cuit,11) end,'ACTIVO')
    returning id_proveedor into v_prov;
  end if;

  v_tipo := upper(coalesce(x->>'tipo_comprobante','OTRO'));
  select id_comprobante into v_dup from comprobantes_compra_nuevo
   where id_proveedor=v_prov and tipo_comprobante=v_tipo and numero_comprobante=v_num limit 1;
  if v_dup is not null then
    insert into archivos_procesados_nuevo(id_archivo_drive,nombre,tipo_documento,numero_comprobante,fecha_documento,estado,id_proveedor,id_comprobante)
    values (p_file,p_nombre,v_tipo_doc,v_num,v_fecha,'revision',v_prov,v_dup)
    on conflict (id_archivo_drive) do update set estado='revision',id_proveedor=v_prov,id_comprobante=v_dup;
    return jsonb_build_object('estado','duplicado','id_comprobante',v_dup);
  end if;

  v_sub := nullif(x->>'subtotal','')::numeric;
  insert into comprobantes_compra_nuevo(id_proveedor,tipo_comprobante,numero_comprobante,fecha_comprobante,subtotal,total_iva,
    total_percepciones,total_comprobante,estado,usuario_responsable)
  values (v_prov,v_tipo,v_num,v_fecha,v_sub,nullif(x->>'iva','')::numeric,nullif(x->>'percepciones','')::numeric,
    nullif(x->>'total','')::numeric,'CARGADO',p_usuario)
  returning id_comprobante into v_comp;

  for it in select * from jsonb_array_elements(coalesce(x->'items','[]'::jsonb)) loop
    continue when coalesce(it->>'descripcion','') = '';
    v_idprod := null;
    select id_producto into v_idprod from alias_producto_proveedor
     where id_proveedor=v_prov and lower(regexp_replace(trim(descripcion_original),'\s+',' ','g')) = lower(regexp_replace(trim(it->>'descripcion'),'\s+',' ','g')) limit 1;
    insert into items_compra_nuevo(id_comprobante,id_producto,codigo_proveedor,descripcion_original,cantidad,precio_unitario,
      descuento_pct,importe_total,estado_coincidencia)
    values (v_comp,v_idprod,nullif(it->>'codigo',''),it->>'descripcion',coalesce(nullif(it->>'cantidad','')::numeric,0),
      coalesce(nullif(it->>'precio_unitario','')::numeric,0),nullif(it->>'descuento_pct','')::numeric,
      coalesce(nullif(it->>'importe','')::numeric,0),case when v_idprod is null then 'SIN_COINCIDENCIA' else 'COINCIDE' end);
    v_items := v_items + 1;
    if v_idprod is null then v_sin := v_sin + 1; end if;
  end loop;

  select coalesce(sum(importe_total),0) into v_suma from items_compra_nuevo where id_comprobante=v_comp;
  v_cuadra := coalesce(v_sub,0) > 0 and abs(v_suma - v_sub)/v_sub <= 0.03;
  if not v_cuadra then update comprobantes_compra_nuevo set estado='REVISAR' where id_comprobante=v_comp; end if;

  insert into archivos_procesados_nuevo(id_archivo_drive,nombre,tipo_documento,numero_comprobante,fecha_documento,estado,id_proveedor,id_comprobante)
  values (p_file,p_nombre,v_tipo_doc,v_num,v_fecha,'procesado',v_prov,v_comp)
  on conflict (id_archivo_drive) do update set nombre=excluded.nombre,tipo_documento=excluded.tipo_documento,
    numero_comprobante=excluded.numero_comprobante,fecha_documento=excluded.fecha_documento,estado='procesado',
    id_proveedor=v_prov,id_comprobante=v_comp;

  return jsonb_build_object('estado','procesado','id_comprobante',v_comp,'id_proveedor',v_prov,'items',v_items,'cuadra',v_cuadra,'sin_coincidencia',v_sin);
end $function$;

CREATE OR REPLACE FUNCTION public.cargar_envio(p_id_venta integer, p_costo numeric)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
begin
  if p_costo is null or p_costo < 0 then
    raise exception 'El costo de envío no es válido';
  end if;
  update ventas
     set costo_envio = p_costo,
         total = subtotal - coalesce(descuento_global,0) + p_costo
   where id_venta = p_id_venta;
  if not found then
    raise exception 'Venta no encontrada';
  end if;
end $function$;

CREATE OR REPLACE FUNCTION public.cargar_lote_comprobantes(p jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
declare
  el jsonb;
  v_id integer;
  r jsonb := '[]'::jsonb;
begin
  for el in select * from jsonb_array_elements(p) loop
    begin
      v_id := public.cargar_comprobante_compra(el);
      r := r || jsonb_build_object('numero', el->>'numero', 'estado', 'CARGADO', 'id_comprobante', v_id);
    exception when others then
      r := r || jsonb_build_object('numero', el->>'numero', 'estado', 'ERROR', 'detalle', sqlerrm);
    end;
  end loop;
  return r;
end;
$function$;

CREATE OR REPLACE FUNCTION public.clasificar_documento(p_proveedor integer, p_tipo text, p_fecha date, p_numero text, p_total numeric, p_es_lista boolean DEFAULT false, p_ultima_lista date DEFAULT NULL::date)
 RETURNS TABLE(destino text, motivo text, afecta_cta_cte boolean, afecta_stock boolean)
 LANGUAGE plpgsql
 STABLE
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
declare r regla_impacto_proveedor%rowtype; prov_ok boolean; tipo_ok boolean;
begin
  select (estado = 'ACTIVO') into prov_ok from proveedores where id_proveedor = p_proveedor;
  if p_es_lista then
    if coalesce(prov_ok,false) = false then return query select 'REVISION','proveedor_no_existe',null::boolean,null::boolean; return; end if;
    if p_fecha is null then return query select 'REVISION','sin_fecha',null::boolean,null::boolean; return; end if;
    if p_ultima_lista is not null and p_fecha <= p_ultima_lista then
      return query select 'REVISION','fecha_menor_a_ultima_lista',null::boolean,null::boolean; return; end if;
    return query select 'LISTA','ok',null::boolean,null::boolean; return;
  end if;
  if coalesce(prov_ok,false) = false then return query select 'REVISION','proveedor_no_existe_o_no_aprobado',null::boolean,null::boolean; return; end if;
  select exists(select 1 from tipos_comprobante where nombre = p_tipo and activo) into tipo_ok;
  if not tipo_ok then return query select 'REVISION','tipo_no_autorizado',null::boolean,null::boolean; return; end if;
  if p_numero is null or p_fecha is null or p_total is null then
    return query select 'REVISION','faltan_datos_obligatorios',null::boolean,null::boolean; return; end if;
  select * into r from regla_impacto_proveedor where id_proveedor = p_proveedor and tipo_comprobante = p_tipo;
  if not found then return query select 'REVISION','sin_regla_proveedor_tipo',null::boolean,null::boolean; return; end if;
  if r.accion_cta_cte is null or r.accion_stock is null then
    return query select 'REVISION','sin_accion_proveedor_tipo',null::boolean,null::boolean; return; end if;
  return query select 'PROCESADO','ok', (r.accion_cta_cte <> 'sin_accion'), (r.accion_stock <> 'sin_accion');
end $function$;

CREATE OR REPLACE FUNCTION public.comprobante_movimientos_cc(p_id_proveedor integer, p_numero text)
 RETURNS TABLE(id_movimiento_cc integer, clase text, efecto numeric)
 LANGUAGE sql
 STABLE
 SET search_path TO 'public'
AS $function$
  select m.id_movimiento_cc,
         case
           when exists (select 1 from pagos_proveedor pp where pp.id_movimiento_cc = m.id_movimiento_cc)
             or m.concepto ilike 'Pago via%' or m.concepto ilike 'Pago Ft%'
             or m.concepto ilike 'NOTA CREDITO%' or m.concepto ilike 'NOTA DEBITO%' then 'pago'
           when m.tipo in ('DEBITO', 'CREDITO', 'PAGO')
             and m.concepto ~* '^(Comprobante|Factura|Presupuesto|Remito|Nota de cr(é|e)dito|Nota de d(é|e)bito|Transferencias?|Correcci(ó|o)n (aplicada|reversa)|Ajuste comprobante) ' then 'propio'
           else 'dudoso'
         end,
         case when m.tipo = 'DEBITO' then m.importe else -m.importe end
    from movimientos_cuenta_proveedor m
   where m.id_proveedor = p_id_proveedor and m.referencia_id = p_numero
$function$;

CREATE OR REPLACE FUNCTION public.comprobante_stock(p_id integer)
 RETURNS TABLE(id_producto integer, neto numeric, pendiente numeric, filas_pendientes integer, viejo boolean, contado_despues boolean)
 LANGUAGE sql
 STABLE
 SET search_path TO 'public'
AS $function$
  with mov as (
    select s.id_producto,
           sum(case when s.tipo_movimiento = 'ENTRADA' then s.cantidad else -s.cantidad end) as neto,
           bool_or(s.origen in ('COMPRA', 'REVERSA_COMPRA') and s.referencia_id = p_id::text) as viejo,
           min(s.id_movimiento) as primero,
           min(s.fecha_registro) as desde
      from movimientos_stock s
     where (s.origen in ('COMPRA', 'REVERSA_COMPRA') and s.referencia_id = p_id::text)
        or s.referencia_id like 'comprobante:' || p_id::text || ':item:%'
     group by s.id_producto
  ), esp as (
    select i.id_producto, sum(i.cantidad) as pendiente, count(*)::integer as filas
      from ingresos_sin_confirmar i
     where i.nota like 'comprobante:' || p_id::text || ':item:%'
     group by i.id_producto
  )
  select coalesce(mov.id_producto, esp.id_producto),
         coalesce(mov.neto, 0), coalesce(esp.pendiente, 0), coalesce(esp.filas, 0), coalesce(mov.viejo, false),
         mov.primero is not null and (
           exists (select 1 from movimientos_stock k
                    where k.id_producto = mov.id_producto and k.origen = 'CONTEO_REAL' and k.id_movimiento > mov.primero)
           or exists (select 1 from productos p
                       where p.id_producto = mov.id_producto and p.stock_confirmado_at > (mov.desde at time zone 'UTC')))
    from mov full join esp on esp.id_producto = mov.id_producto
$function$;

CREATE OR REPLACE FUNCTION public.confirmar_pago_envio(p_id_venta integer, p_mp_payment_id text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
begin
  update ventas
     set envio_cobrado = true,
         envio_medio = 'mercado_pago',
         mp_payment_id = coalesce(p_mp_payment_id, mp_payment_id)
   where id_venta = p_id_venta;
end $function$;

CREATE OR REPLACE FUNCTION public.confirmar_pago_web(p_id_venta integer, p_mp_payment_id text, p_monto numeric)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare v record; v_medio integer;
begin
  select * into v from public.ventas where id_venta = p_id_venta and canal = 'WEB' for update;
  if not found then return 'INEXISTENTE'; end if;
  if v.estado = 'PAGADA' or v.estado = 'ENTREGADA' then return 'YA_PAGADO'; end if;
  if v.estado = 'ANULADA' then return 'ANULADO'; end if;
  if p_monto + 0.01 < v.total then return 'MONTO_INSUFICIENTE'; end if;
  select id_medio into v_medio from public.medios_pago where activo and nombre ilike '%mercado%' order by id_medio limit 1;
  insert into public.pagos (id_venta, id_medio, monto) values (v.id_venta, coalesce(v_medio, v.id_medio_pedido), v.total);
  update public.ventas set estado = 'PAGADA', mp_payment_id = p_mp_payment_id where id_venta = v.id_venta;
  return 'OK';
end $function$;

CREATE OR REPLACE FUNCTION public.confirmar_stock_masivo(p_nota text DEFAULT 'Confirmación masiva inicial'::text)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare v_user text; v_n integer;
begin
  if not public.tiene_permiso('ingreso') then raise exception 'No autorizado'; end if;
  select coalesce(nombre, auth.uid()::text) into v_user from public.perfiles where id = auth.uid();
  update public.productos set stock_confirmado_at = now(), fecha_actualizacion = now()
   where stock_confirmado_at is null;
  get diagnostics v_n = row_count;
  insert into public.auditoria (modulo, accion, descripcion, usuario_responsable)
  values ('STOCK','CONFIRMAR_STOCK_MASIVO',
          v_n || ' productos confirmados sin conteo (valor del sistema). ' || coalesce(p_nota,''), v_user);
  return v_n;
end $function$;

CREATE OR REPLACE FUNCTION public.confirmar_stock_real(p_id_producto integer, p_cantidad numeric, p_nota text DEFAULT NULL::text)
 RETURNS numeric
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare prod record; v_user text; v_dif numeric;
begin
  if not public.tiene_permiso('ingreso') then raise exception 'No autorizado'; end if;
  if p_cantidad is null or p_cantidad < 0 then raise exception 'La cantidad contada no puede ser negativa'; end if;
  select * into prod from public.productos where id_producto = p_id_producto for update;
  if not found then raise exception 'Producto inexistente'; end if;
  if not prod.es_fraccion and p_cantidad <> trunc(p_cantidad) then raise exception '% se maneja por unidad entera', prod.nombre; end if;
  select coalesce(nombre, auth.uid()::text) into v_user from public.perfiles where id = auth.uid();
  v_dif := p_cantidad - coalesce(prod.stock_actual,0);
  update public.productos set stock_actual = p_cantidad, stock_confirmado_at = now(), fecha_actualizacion = now() where id_producto = p_id_producto;
  insert into public.movimientos_stock (id_producto, tipo_movimiento, cantidad, stock_resultante, origen, referencia_id, usuario_responsable)
  values (p_id_producto, case when v_dif >= 0 then 'ENTRADA' else 'SALIDA' end, abs(v_dif), p_cantidad, 'CONTEO_REAL', p_nota, v_user);
  insert into public.auditoria (modulo, accion, descripcion, usuario_responsable)
  values ('STOCK', 'CONFIRMAR_STOCK', 'Producto '||p_id_producto||': sistema '||coalesce(prod.stock_actual,0)||' -> real '||p_cantidad, v_user);
  return p_cantidad;
end $function$;

CREATE OR REPLACE FUNCTION public.corregir_impacto_comprobante(p_id integer, p_cta boolean, p_stock boolean, p_usuario text, p_motivo text DEFAULT NULL::text, p_costo boolean DEFAULT NULL::boolean)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
declare
  c comprobantes_compra%rowtype; sgn integer; sgn_rev integer; prev numeric; nuevo numeric;
  m record; cnt integer := 0; delta numeric; ant_cc boolean; ant_st boolean; ref text; st_res numeric;
  acc_cta text; acc_stk text; acc_cto text; v_costo boolean; r record; v_cc int := 0; v_cr int := 0; v_omit int := 0;
begin
  select * into c from comprobantes_compra where id_comprobante = p_id for update;
  if not found then raise exception 'Comprobante inexistente'; end if;
  v_costo := coalesce(p_costo, c.imputa_costo);
  if c.imputa_cta_cte is not distinct from p_cta and c.imputa_stock is not distinct from p_stock
     and c.imputa_costo is not distinct from v_costo then
    return jsonb_build_object('estado','sin_cambios');
  end if;
  ref := c.numero_comprobante;

  select accion_cta_cte, accion_stock, accion_costo into acc_cta, acc_stk, acc_cto
    from regla_impacto_proveedor where id_proveedor = c.id_proveedor and tipo_comprobante = c.tipo_comprobante;
  if p_cta is true and coalesce(acc_cta, 'sin_accion') not in ('suma','resta') then
    raise exception 'Sin acción de cuenta corriente para proveedor % tipo %', c.id_proveedor, c.tipo_comprobante;
  end if;
  sgn := case when acc_cta = 'resta' then -1 else 1 end;
  -- Reversa: el signo con que se aplicó; si no quedó guardado, el de la regla.
  sgn_rev := coalesce(c.signo_cta_cte, case when acc_cta = 'resta' then -1 else 1 end);

  if c.imputa_cta_cte is true and p_cta is distinct from true and c.cta_cte_aplicada_at is not null then
    select coalesce((select saldo_resultante from movimientos_cuenta_proveedor where id_proveedor = c.id_proveedor order by fecha_registro desc, id_movimiento_cc desc limit 1), 0) into prev;
    nuevo := prev - sgn_rev * c.total_comprobante;
    insert into movimientos_cuenta_proveedor (id_proveedor, tipo, concepto, referencia_id, importe, saldo_resultante, usuario_responsable, fecha_operacion, fecha_registro, es_credito)
    values (c.id_proveedor, case when sgn_rev > 0 then 'CREDITO' else 'DEBITO' end, 'Corrección reversa ' || ref, ref, c.total_comprobante, nuevo, p_usuario, current_date, now(), false);
    insert into cuentas_proveedor (id_proveedor, saldo_deuda, fecha_actualizacion) values (c.id_proveedor, nuevo, now())
      on conflict (id_proveedor) do update set saldo_deuda = excluded.saldo_deuda, fecha_actualizacion = now();
    update comprobantes_compra set cta_cte_aplicada_at = null, signo_cta_cte = null where id_comprobante = p_id;
  end if;

  if p_cta is true and c.imputa_cta_cte is distinct from true then
    select coalesce((select saldo_resultante from movimientos_cuenta_proveedor where id_proveedor = c.id_proveedor order by fecha_registro desc, id_movimiento_cc desc limit 1), 0) into prev;
    nuevo := prev + sgn * c.total_comprobante;
    insert into movimientos_cuenta_proveedor (id_proveedor, tipo, concepto, referencia_id, importe, saldo_resultante, usuario_responsable, fecha_operacion, fecha_registro, es_credito)
    values (c.id_proveedor, case when sgn > 0 then 'DEBITO' else 'CREDITO' end, 'Corrección aplicada ' || ref, ref, c.total_comprobante, nuevo, p_usuario, current_date, now(), false);
    insert into cuentas_proveedor (id_proveedor, saldo_deuda, fecha_actualizacion) values (c.id_proveedor, nuevo, now())
      on conflict (id_proveedor) do update set saldo_deuda = excluded.saldo_deuda, fecha_actualizacion = now();
    update comprobantes_compra set cta_cte_aplicada_at = now(), signo_cta_cte = sgn where id_comprobante = p_id;
  end if;

  if c.imputa_stock is true and p_stock is distinct from true then
    for m in
      select * from movimientos_stock
       where (origen = 'COMPRA' and referencia_id = p_id::text)
          or referencia_id like 'comprobante:' || p_id::text || ':item:%'
       order by id_movimiento
    loop
      delta := case when m.tipo_movimiento = 'ENTRADA' then -m.cantidad else m.cantidad end;
      update productos set stock_actual = stock_actual + delta where id_producto = m.id_producto returning stock_actual into st_res;
      insert into movimientos_stock (id_producto, tipo_movimiento, cantidad, stock_resultante, origen, referencia_id, usuario_responsable, fecha_registro)
      values (m.id_producto, case when delta < 0 then 'SALIDA' else 'ENTRADA' end, abs(m.cantidad), st_res, 'REVERSA_COMPRA', p_id::text, p_usuario, now());
      cnt := cnt + 1;
    end loop;
  end if;

  if v_costo is true and c.imputa_costo is distinct from true
     and c.estado = 'APROBADO' and c.tipo_comprobante !~~* 'NOTA_%' then
    for r in
      select distinct on (i.id_producto) i.id_producto,
             round(i.precio_unitario / coalesce(nullif(i.factor_unidad, 0), 1), 2) as x_bruto,
             round((1 - i.importe_total / nullif(i.precio_unitario * i.cantidad, 0)) * 100, 2) as d_pct
        from items_compra i
       where i.id_comprobante = p_id and i.id_producto is not null and i.cantidad > 0
         and i.importe_total > 0 and i.precio_unitario > 0 and i.importe_total / i.cantidad >= 5
       order by i.id_producto, i.id_item desc
    loop
      select nullif(costo_base, 0) into prev from productos where id_producto = r.id_producto;
      if prev is distinct from r.x_bruto then
        update productos set costo_base = r.x_bruto,
               descuento_pct = case when coalesce(r.d_pct, 0) > 0 and r.d_pct <= 40 then r.d_pct else descuento_pct end
         where id_producto = r.id_producto;
        perform recalcular_producto(r.id_producto);
        insert into historial_costos (id_producto, costo_anterior, costo_nuevo, origen_cambio, usuario_responsable)
        values (r.id_producto, coalesce(prev, 0), r.x_bruto, 'COMPRA ' || ref, p_usuario);
        v_cc := v_cc + 1;
      end if;
    end loop;
    update comprobantes_compra set confirmacion_costos = jsonb_build_object('aplicado', true, 'fecha', now(), 'usuario', p_usuario, 'productos', v_cc) where id_comprobante = p_id;
  end if;

  if c.imputa_costo is true and v_costo is distinct from true
     and coalesce((c.confirmacion_costos ->> 'aplicado')::boolean, false) then
    for r in
      select distinct on (h.id_producto) h.id_producto, h.costo_anterior, h.costo_nuevo
        from historial_costos h
       where h.origen_cambio = 'COMPRA ' || ref
       order by h.id_producto, h.id_historial desc
    loop
      if exists (select 1 from productos where id_producto = r.id_producto and costo_base = r.costo_nuevo) then
        update productos set costo_base = r.costo_anterior where id_producto = r.id_producto;
        perform recalcular_producto(r.id_producto);
        insert into historial_costos (id_producto, costo_anterior, costo_nuevo, origen_cambio, usuario_responsable)
        values (r.id_producto, r.costo_nuevo, r.costo_anterior, 'REVERSA COMPRA ' || ref, p_usuario);
        v_cr := v_cr + 1;
      else
        v_omit := v_omit + 1;
      end if;
    end loop;
    update comprobantes_compra set confirmacion_costos = null where id_comprobante = p_id;
  end if;

  ant_cc := case when acc_cta is not null then acc_cta <> 'sin_accion' end;
  ant_st := case when acc_stk is not null then acc_stk <> 'sin_accion' end;
  update comprobantes_compra set imputa_cta_cte = p_cta, imputa_stock = p_stock, imputa_costo = v_costo where id_comprobante = p_id;
  insert into regla_impacto_proveedor (id_proveedor, tipo_comprobante, accion_cta_cte, accion_stock, accion_costo, actualizado_por, actualizado_at)
  values (c.id_proveedor, c.tipo_comprobante,
          case when p_cta is true then acc_cta else 'sin_accion' end,
          case when p_stock is true then case when acc_stk in ('suma','resta') then acc_stk else 'suma' end else 'sin_accion' end,
          case when v_costo is true then 'suma' else 'sin_accion' end,
          p_usuario, now())
  on conflict (id_proveedor, tipo_comprobante) do update set
    accion_cta_cte = excluded.accion_cta_cte, accion_stock = excluded.accion_stock, accion_costo = excluded.accion_costo,
    actualizado_por = excluded.actualizado_por, actualizado_at = now();
  insert into regla_impacto_historial (id_proveedor, tipo_comprobante, antes_cta_cte, despues_cta_cte, antes_stock, despues_stock, usuario, motivo)
  values (c.id_proveedor, c.tipo_comprobante, ant_cc, p_cta, ant_st, p_stock, p_usuario, coalesce(p_motivo, 'corrección comprobante ' || p_id));

  return jsonb_build_object('estado','corregido','reversas_stock',cnt,'cta_cte',p_cta,'stock',p_stock,'costo',v_costo,
    'costos_aplicados',v_cc,'costos_revertidos',v_cr,'costos_omitidos',v_omit,'signo_cta_cte', case when p_cta is true then sgn else null end);
end $function$;

CREATE OR REPLACE FUNCTION public.costo_con_impuestos(p_costo_neto numeric, p_tiene_iva boolean, p_percepcion_pct numeric DEFAULT 0, p_retencion_pct numeric DEFAULT 0)
 RETURNS numeric
 LANGUAGE plpgsql
 IMMUTABLE
AS $function$
                                                                                                                                                DECLARE
                                                                                                                                                  v_iva numeric := CASE WHEN p_tiene_iva THEN 21 ELSE 0 END;
                                                                                                                                                    v_total_pct numeric := v_iva + COALESCE(p_percepcion_pct, 0) + COALESCE(p_retencion_pct, 0);
                                                                                                                                                    BEGIN
                                                                                                                                                      RETURN round(p_costo_neto * (1 + v_total_pct / 100) * 100) / 100;
                                                                                                                                                      END;
                                                                                                                                                      $function$;

CREATE OR REPLACE FUNCTION public.crear_pedido(p_items jsonb, p_id_medio integer, p_nota text DEFAULT NULL::text, p_codigo_ref text DEFAULT NULL::text, p_nombre text DEFAULT NULL::text, p_telefono text DEFAULT NULL::text, p_email text DEFAULT NULL::text)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_uid uuid := auth.uid(); v_cli integer; v_id integer; v_user text; it jsonb; prod record;
  v_cant numeric; v_precio numeric; v_imp numeric; v_total numeric := 0; v_nuevo numeric;
  v_pct numeric; v_desc numeric := 0; v_premio integer; v_dueno uuid; v_cod text;
begin
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then raise exception 'El carrito está vacío'; end if;
  if not exists (select 1 from public.medios_pago where id_medio = p_id_medio and activo) then raise exception 'Elegí un medio de pago válido'; end if;

  if v_uid is null then
    if coalesce(trim(p_nombre), '') = '' or coalesce(trim(p_telefono), '') = '' then
      raise exception 'Ingresá tu nombre y WhatsApp para hacer el pedido';
    end if;
    v_user := left(trim(p_nombre), 150);
    select id_cliente into v_cli from public.clientes
     where user_id is null and telefono = left(trim(p_telefono), 30)
     order by id_cliente limit 1;
    if v_cli is null then
      insert into public.clientes (nombre, telefono, email)
      values (left(trim(p_nombre), 200), left(trim(p_telefono), 30), nullif(lower(trim(p_email)), ''))
      returning id_cliente into v_cli;
    else
      update public.clientes
         set nombre = left(trim(p_nombre), 200),
             email = coalesce(nullif(lower(trim(p_email)), ''), email)
       where id_cliente = v_cli;
    end if;
  else
    select coalesce(p.nombre, u.email) into v_user from auth.users u left join public.perfiles p on p.id = u.id where u.id = v_uid;
    select id_cliente into v_cli from public.clientes where user_id = v_uid;
    if v_cli is null then
      insert into public.clientes (nombre, email, user_id)
      select coalesce(p.nombre, u.email), u.email, u.id from auth.users u left join public.perfiles p on p.id = u.id where u.id = v_uid
      returning id_cliente into v_cli;
    end if;
  end if;

  insert into public.ventas (operacion_id, id_cliente, usuario_responsable, canal, estado, id_medio_pedido, nota_pedido)
  values ('W-' || to_char(now() at time zone 'America/Argentina/Buenos_Aires','YYMMDDHH24MISS') || '-' || substr(gen_random_uuid()::text,1,4),
          v_cli, v_user, 'WEB', 'PENDIENTE', p_id_medio, nullif(trim(p_nota), ''))
  returning id_venta into v_id;

  for it in select * from jsonb_array_elements(p_items) loop
    v_cant := (it->>'cantidad')::numeric;
    select * into prod from public.productos where id_producto = (it->>'id_producto')::integer and estado = 'ACTIVO' and visible_web for update;
    if not found then raise exception 'Un producto del carrito ya no está disponible'; end if;
    if v_cant is null or v_cant <= 0 then raise exception 'Cantidad inválida en %', prod.nombre; end if;
    if not prod.es_fraccion and v_cant <> trunc(v_cant) then raise exception '% se vende por unidad entera', prod.nombre; end if;
    select coalesce(
      (select o.precio_oferta from public.ofertas o where o.id_producto = prod.id_producto and o.activa and o.desde <= now() and (o.hasta is null or o.hasta > now()) order by o.desde desc limit 1),
      (select pr.precio_publico from public.precios pr where pr.id_producto = prod.id_producto)) into v_precio;
    if v_precio is null then raise exception '% no tiene precio', prod.nombre; end if;
    v_imp := round(v_cant * v_precio, 2);
    insert into public.items_venta (id_venta, id_producto, cantidad, precio_unitario, importe_total) values (v_id, prod.id_producto, v_cant, v_precio, v_imp);
    v_nuevo := prod.stock_actual - v_cant;
    update public.productos set stock_actual = v_nuevo, fecha_actualizacion = now() where id_producto = prod.id_producto;
    insert into public.movimientos_stock (id_producto, tipo_movimiento, cantidad, stock_resultante, origen, referencia_id, usuario_responsable)
    values (prod.id_producto, 'SALIDA', v_cant, v_nuevo, 'PEDIDO_WEB', v_id::text, v_user);
    v_total := v_total + v_imp;
  end loop;

  -- El premio/bienvenida por recomendación necesita una cuenta: en pedidos de invitado no se aplica.
  if v_uid is not null then
    v_pct := _referido_pct();
    if v_pct > 0 then
      select id_referido into v_premio from referidos where referidor = v_uid and premio_estado = 'DISPONIBLE'
      order by id_referido limit 1 for update;
      if v_premio is not null then
        v_desc := round(v_total * v_pct / 100, 2);
        update referidos set premio_estado = 'USADO', id_venta_premio = v_id, descuento_premio = v_desc where id_referido = v_premio;
      else
        v_cod := upper(trim(coalesce(p_codigo_ref, '')));
        select user_id into v_dueno from codigos_referido where codigo = v_cod;
        if v_dueno is not null and v_dueno <> v_uid
           and not exists (select 1 from referidos where referido = v_uid)
           and not exists (select 1 from ventas v where v.id_cliente = v_cli and v.id_venta <> v_id and v.estado <> 'ANULADA') then
          v_desc := round(v_total * v_pct / 100, 2);
          insert into referidos (referidor, referido, codigo, id_venta_referido, descuento_referido)
          values (v_dueno, v_uid, v_cod, v_id, v_desc);
        end if;
      end if;
    end if;
  end if;

  update public.ventas set subtotal = v_total, descuento_global = v_desc, total = v_total - v_desc where id_venta = v_id;
  return v_id;
end $function$;

CREATE OR REPLACE FUNCTION public.crear_pedido_catalogo(p_token uuid, p_device text, p_items jsonb, p_id_medio integer, p_nombre text, p_telefono text, p_nota text DEFAULT NULL::text)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare cat catalogos_envio%rowtype; v_cli int; v_id int; it jsonb; prod record; v_cant numeric; v_precio numeric; v_imp numeric; v_total numeric:=0; v_nuevo numeric; v_tel text;
begin
  select * into cat from catalogos_envio where id=p_token for update;
  if not found then raise exception 'Catálogo inválido'; end if;
  if cat.vence_en < now() then raise exception 'Este catálogo venció. Pedí uno nuevo por WhatsApp.'; end if;
  if cat.device_id is not null and cat.device_id <> coalesce(p_device,'') then raise exception 'Este catálogo es personal y ya se abrió en otro dispositivo.'; end if;
  if cat.pedidos >= 5 then raise exception 'Se alcanzó el máximo de pedidos de este catálogo.'; end if;
  if coalesce(trim(p_nombre),'')='' then raise exception 'Escribí tu nombre'; end if;
  v_tel := regexp_replace(coalesce(p_telefono,''),'\D','','g');
  if length(v_tel) < 8 then raise exception 'Escribí un teléfono válido'; end if;
  if p_items is null or jsonb_typeof(p_items)<>'array' or jsonb_array_length(p_items)=0 then raise exception 'El carrito está vacío'; end if;
  if not exists (select 1 from medios_pago where id_medio=p_id_medio and activo) then raise exception 'Elegí un medio de pago válido'; end if;

  select id_cliente into v_cli from clientes where regexp_replace(coalesce(telefono,''),'\D','','g')=v_tel order by id_cliente limit 1;
  if v_cli is null then insert into clientes(nombre,telefono) values (trim(p_nombre), v_tel) returning id_cliente into v_cli; end if;

  insert into ventas(operacion_id,id_cliente,usuario_responsable,canal,estado,id_medio_pedido,nota_pedido)
  values ('C-'||to_char(now() at time zone 'America/Argentina/Buenos_Aires','YYMMDDHH24MISS')||'-'||substr(gen_random_uuid()::text,1,4),
    v_cli, 'catalogo '||cat.lista, 'WEB','PENDIENTE', p_id_medio,
    'Catálogo '||cat.lista||' · '||trim(p_nombre)||' · '||v_tel||coalesce(' · '||nullif(trim(p_nota),''),''))
  returning id_venta into v_id;

  for it in select * from jsonb_array_elements(p_items) loop
    v_cant := (it->>'cantidad')::numeric;
    select * into prod from productos where id_producto=(it->>'id_producto')::int and estado='ACTIVO' and visible_web for update;
    if not found then raise exception 'Un producto ya no está disponible'; end if;
    if v_cant is null or v_cant<=0 then raise exception 'Cantidad inválida en %', prod.nombre; end if;
    if not prod.es_fraccion and v_cant<>trunc(v_cant) then raise exception '% se vende por unidad entera', prod.nombre; end if;
    if cat.lista='reventa' then
      select pr.precio_reventa into v_precio from precios pr where pr.id_producto=prod.id_producto;
    else
      select coalesce((select o.precio_oferta from ofertas o where o.id_producto=prod.id_producto and o.activa and o.desde<=now() and (o.hasta is null or o.hasta>now()) order by o.desde desc limit 1),
        (select pr.precio_publico from precios pr where pr.id_producto=prod.id_producto)) into v_precio;
    end if;
    if v_precio is null or v_precio<=0 then raise exception '% no tiene precio', prod.nombre; end if;
    v_imp := round(v_cant*v_precio,2);
    insert into items_venta(id_venta,id_producto,cantidad,precio_unitario,importe_total) values (v_id,prod.id_producto,v_cant,v_precio,v_imp);
    v_nuevo := prod.stock_actual - v_cant;
    update productos set stock_actual=v_nuevo, fecha_actualizacion=now() where id_producto=prod.id_producto;
    insert into movimientos_stock(id_producto,tipo_movimiento,cantidad,stock_resultante,origen,referencia_id,usuario_responsable)
    values (prod.id_producto,'SALIDA',v_cant,v_nuevo,'PEDIDO_WEB',v_id::text,'catalogo');
    v_total := v_total + v_imp;
  end loop;
  update ventas set subtotal=v_total, descuento_global=0, total=v_total where id_venta=v_id;
  update catalogos_envio set pedidos=pedidos+1, device_id=coalesce(device_id,p_device), abierto_en=coalesce(abierto_en,now()) where id=p_token;
  return v_id;
end $function$;

CREATE OR REPLACE FUNCTION public.crear_venta(p_id_cliente integer, p_items jsonb, p_pagos jsonb DEFAULT '[]'::jsonb)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_id integer; v_user text; it jsonb; pg jsonb; prod record;
  v_cant numeric; v_precio numeric; v_imp numeric; v_total numeric := 0; v_pagado numeric := 0; v_nuevo numeric;
begin
  if not public.tiene_permiso('ventas') then raise exception 'No autorizado'; end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'La venta no tiene productos';
  end if;
  select coalesce(nombre, auth.uid()::text) into v_user from public.perfiles where id = auth.uid();

  insert into public.ventas (operacion_id, id_cliente, usuario_responsable, canal)
  values ('V-' || to_char(now() at time zone 'America/Argentina/Buenos_Aires','YYMMDDHH24MISS') || '-' || substr(gen_random_uuid()::text,1,4),
          p_id_cliente, v_user, 'MOSTRADOR')
  returning id_venta into v_id;

  for it in select * from jsonb_array_elements(p_items) loop
    v_cant := (it->>'cantidad')::numeric;
    select * into prod from public.productos where id_producto = (it->>'id_producto')::integer and estado = 'ACTIVO' for update;
    if not found then raise exception 'Producto inexistente o inactivo'; end if;
    if v_cant is null or v_cant <= 0 then raise exception 'Cantidad inválida en %', prod.nombre; end if;
    if not prod.es_fraccion and v_cant <> trunc(v_cant) then raise exception '% se vende por unidad entera', prod.nombre; end if;

    select coalesce(
      (select o.precio_oferta from public.ofertas o where o.id_producto = prod.id_producto and o.activa and o.desde <= now()
         and (o.hasta is null or o.hasta > now()) order by o.desde desc limit 1),
      (select pr.precio_publico from public.precios pr where pr.id_producto = prod.id_producto)) into v_precio;
    if v_precio is null then raise exception '% no tiene precio cargado', prod.nombre; end if;

    v_imp := round(v_cant * v_precio, 2);
    insert into public.items_venta (id_venta, id_producto, cantidad, precio_unitario, importe_total)
    values (v_id, prod.id_producto, v_cant, v_precio, v_imp);

    v_nuevo := prod.stock_actual - v_cant;
    update public.productos set stock_actual = v_nuevo, fecha_actualizacion = now() where id_producto = prod.id_producto;
    insert into public.movimientos_stock (id_producto, tipo_movimiento, cantidad, stock_resultante, origen, referencia_id, usuario_responsable)
    values (prod.id_producto, 'SALIDA', v_cant, v_nuevo, 'VENTA', v_id::text, v_user);
    v_total := v_total + v_imp;
  end loop;

  update public.ventas set subtotal = v_total, total = v_total where id_venta = v_id;

  if p_pagos is not null and jsonb_typeof(p_pagos) = 'array' and jsonb_array_length(p_pagos) > 0 then
    for pg in select * from jsonb_array_elements(p_pagos) loop
      insert into public.pagos (id_venta, id_medio, monto, referencia_externa)
      values (v_id, (pg->>'id_medio')::integer, (pg->>'monto')::numeric, pg->>'referencia');
      v_pagado := v_pagado + (pg->>'monto')::numeric;
    end loop;
    if round(v_pagado,2) <> round(v_total,2) then raise exception 'Los pagos (%) no coinciden con el total (%)', v_pagado, v_total; end if;
  end if;
  return v_id;
end $function$;

CREATE OR REPLACE FUNCTION public.cuidados_para_avisar(p_dias integer)
 RETURNS TABLE(user_id uuid, id_cuidado integer, mascota text, titulo text, id_producto integer, dias_restantes integer)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
#variable_conflict use_column
declare v_hoy date := (now() at time zone 'America/Argentina/Buenos_Aires')::date;
begin
  return query
  with a as (
    select c.user_id, c.id_cuidado, m.nombre as mascota, c.titulo, c.id_producto,
           (c.fecha + coalesce(c.cada_dias, 0)) as proxima, c.ultimo_aviso
    from cuidados_mascota c join mascotas_cliente m on m.id_mascota = c.id_mascota
    where c.recordar
  ), b as (
    select a.* from a
    where a.proxima - v_hoy <= p_dias and a.proxima - v_hoy >= -3
      and (a.ultimo_aviso is null or a.ultimo_aviso < a.proxima - p_dias)
  ), marcadas as (
    update cuidados_mascota c set ultimo_aviso = v_hoy from b where c.id_cuidado = b.id_cuidado returning c.id_cuidado
  )
  select b.user_id, b.id_cuidado, b.mascota, b.titulo, b.id_producto, (b.proxima - v_hoy)::integer from b
  where b.id_cuidado in (select id_cuidado from marcadas);
end $function$;

CREATE OR REPLACE FUNCTION public.descuento_pedido(p_codigo text DEFAULT NULL::text)
 RETURNS TABLE(pct numeric, motivo text)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare v_uid uuid := auth.uid(); v_pct numeric := _referido_pct(); v_dueno uuid;
begin
  if v_uid is null or v_pct <= 0 then return; end if;
  if exists (select 1 from referidos where referidor = v_uid and premio_estado = 'DISPONIBLE') then
    return query select v_pct, 'premio'::text; return;
  end if;
  select user_id into v_dueno from codigos_referido where codigo = upper(trim(coalesce(p_codigo, '')));
  if v_dueno is not null and v_dueno <> v_uid
     and not exists (select 1 from referidos where referido = v_uid)
     and not exists (select 1 from ventas v join clientes c on c.id_cliente = v.id_cliente where c.user_id = v_uid and v.estado <> 'ANULADA') then
    return query select v_pct, 'bienvenida'::text;
  end if;
end $function$;

CREATE OR REPLACE FUNCTION public.editar_comprobante_aprobado(p_id integer, p_cab jsonb, p_items jsonb DEFAULT '[]'::jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  c comprobantes_compra%rowtype; n comprobantes_compra%rowtype; i items_compra%rowtype; ni items_compra%rowtype;
  m movimientos_cuenta_proveedor%rowtype; prod productos%rowtype; st record;
  j jsonb; v_user text; v_marca text;
  v_propios int; v_dudosos int; v_mov int; v_ef numeric; v_signo int; v_ef_nuevo numeric; v_saldo numeric;
  v_tipo_mov text; v_concepto text;
  v_old_u numeric; v_new_u numeric; v_marca_neto numeric; v_marca_pend numeric; v_delta numeric; v_stock numeric;
  v_sobreventa boolean;
  v_deuda jsonb := '[]'::jsonb; v_stk jsonb := '[]'::jsonb; v_antes jsonb := '[]'::jsonb; v_despues jsonb := '[]'::jsonb;
begin
  if not public.es_admin() then raise exception 'No autorizado'; end if;
  select coalesce(nombre, auth.uid()::text) into v_user from perfiles where id = auth.uid();
  v_user := left(coalesce(v_user, 'admin'), 150);

  select * into c from comprobantes_compra where id_comprobante = p_id for update;
  if not found then raise exception 'Comprobante inexistente'; end if;
  if c.estado <> 'APROBADO' and c.cta_cte_aplicada_at is null then
    raise exception 'El comprobante no está aprobado: guardalo de la forma normal';
  end if;

  -- Cabecera nueva = la actual pisada con las claves recibidas (lista cerrada de columnas editables).
  n := jsonb_populate_record(c, coalesce((
    select jsonb_object_agg(key, value) from jsonb_each(coalesce(p_cab, '{}'::jsonb))
     where key in ('id_proveedor','tipo_comprobante','numero_comprobante','fecha_comprobante','subtotal','total_iva',
                   'total_percepciones','perc_iibb','perc_iva','retenciones','total_comprobante','nota_revision','descuento')
  ), '{}'::jsonb));
  if n.descuento < 0 then raise exception 'El descuento no puede ser negativo'; end if;

  -- Deuda: sólo si cambia algo que la afecta y la cuenta corriente ya está aplicada.
  if c.cta_cte_aplicada_at is not null
     and (n.total_comprobante is distinct from c.total_comprobante or n.id_proveedor is distinct from c.id_proveedor
          or n.tipo_comprobante is distinct from c.tipo_comprobante or n.numero_comprobante is distinct from c.numero_comprobante) then
    if n.total_comprobante <= 0 then
      raise exception 'El total tiene que ser mayor a cero porque ya está en la cuenta corriente. Si no corresponde, borrá el comprobante.';
    end if;
    if exists (select 1 from comprobantes_compra o where o.id_comprobante <> p_id
                and ((o.id_proveedor = c.id_proveedor and o.numero_comprobante = c.numero_comprobante)
                  or (o.id_proveedor = n.id_proveedor and o.numero_comprobante = n.numero_comprobante))) then
      raise exception 'Hay otro comprobante del mismo proveedor con ese número: no se puede saber qué movimiento de cuenta corriente ajustar.';
    end if;
    select count(*) filter (where t.clase = 'propio'), count(*) filter (where t.clase = 'dudoso'),
           min(t.id_movimiento_cc) filter (where t.clase = 'propio'), min(t.efecto) filter (where t.clase = 'propio')
      into v_propios, v_dudosos, v_mov, v_ef
      from comprobante_movimientos_cc(c.id_proveedor, c.numero_comprobante) t;
    if v_propios <> 1 or v_dudosos > 0 then
      raise exception 'No se puede ajustar la deuda solo: la cuenta corriente tiene % movimiento(s) de este comprobante y % dudoso(s). Total, proveedor, tipo y número quedan bloqueados; el resto se puede editar.', v_propios, v_dudosos;
    end if;
    if abs(abs(v_ef) - c.total_comprobante) > 0.01 then
      raise exception 'El movimiento de cuenta corriente ($%) no coincide con el total del comprobante ($%): revisalo en la cuenta del proveedor antes de cambiar total, proveedor, tipo o número.', abs(v_ef), c.total_comprobante;
    end if;
    if (n.id_proveedor is distinct from c.id_proveedor or n.numero_comprobante is distinct from c.numero_comprobante)
       and exists (select 1 from comprobante_movimientos_cc(n.id_proveedor, n.numero_comprobante) t
                    where t.clase <> 'pago' and t.id_movimiento_cc <> v_mov) then
      raise exception 'Ese proveedor ya tiene un movimiento de cuenta corriente con el número %.', n.numero_comprobante;
    end if;

    select * into m from movimientos_cuenta_proveedor where id_movimiento_cc = v_mov for update;
    if n.id_proveedor is distinct from c.id_proveedor or n.tipo_comprobante is distinct from c.tipo_comprobante then
      v_signo := public.signo_cta_cte_comprobante(n.id_proveedor, n.tipo_comprobante);
      if coalesce(v_signo, 0) = 0 then
        raise exception 'El tipo % no tiene acción de cuenta corriente para ese proveedor: no se puede pasar un comprobante que ya está en la cuenta.', n.tipo_comprobante;
      end if;
      v_tipo_mov := case when v_signo > 0 then 'DEBITO'
                         when n.tipo_comprobante in ('TRANSFERENCIA','PAGO') or n.tipo_comprobante like 'RECIBO%' then 'PAGO'
                         else 'CREDITO' end;
      v_concepto := case v_tipo_mov when 'PAGO' then 'Transferencias ' when 'CREDITO' then 'Nota de crédito ' else 'Comprobante ' end || n.numero_comprobante;
    else
      v_signo := case when m.tipo = 'DEBITO' then 1 else -1 end;
      v_tipo_mov := m.tipo;
      v_concepto := replace(m.concepto, c.numero_comprobante, n.numero_comprobante);
    end if;
    v_ef_nuevo := v_signo * n.total_comprobante;

    -- Resta el efecto anterior en el proveedor anterior y suma el nuevo en el proveedor nuevo (relativo).
    insert into cuentas_proveedor (id_proveedor, saldo_deuda) values (c.id_proveedor, 0), (n.id_proveedor, 0)
      on conflict (id_proveedor) do nothing;
    update cuentas_proveedor set saldo_deuda = saldo_deuda - v_ef, fecha_actualizacion = now() where id_proveedor = c.id_proveedor;
    update cuentas_proveedor set saldo_deuda = saldo_deuda + v_ef_nuevo, fecha_actualizacion = now()
     where id_proveedor = n.id_proveedor returning saldo_deuda into v_saldo;

    if n.id_proveedor is distinct from c.id_proveedor then
      update movimientos_cuenta_proveedor set saldo_resultante = saldo_resultante - v_ef
       where id_proveedor = c.id_proveedor and id_movimiento_cc > v_mov;
      update movimientos_cuenta_proveedor set saldo_resultante = saldo_resultante + v_ef_nuevo
       where id_proveedor = n.id_proveedor and id_movimiento_cc > v_mov;
      v_deuda := jsonb_build_array(
        jsonb_build_object('id_proveedor', c.id_proveedor, 'cambio', -v_ef),
        jsonb_build_object('id_proveedor', n.id_proveedor, 'cambio', v_ef_nuevo));
    else
      update movimientos_cuenta_proveedor set saldo_resultante = saldo_resultante + (v_ef_nuevo - v_ef)
       where id_proveedor = c.id_proveedor and id_movimiento_cc > v_mov;
      v_deuda := jsonb_build_array(jsonb_build_object('id_proveedor', c.id_proveedor, 'cambio', v_ef_nuevo - v_ef));
    end if;

    update movimientos_cuenta_proveedor
       set id_proveedor = n.id_proveedor, tipo = v_tipo_mov, concepto = left(v_concepto, 200),
           referencia_id = n.numero_comprobante, importe = n.total_comprobante,
           saldo_resultante = case when n.id_proveedor is distinct from c.id_proveedor then v_saldo
                                   else saldo_resultante + (v_ef_nuevo - v_ef) end,
           fecha_operacion = case when fecha_operacion = c.fecha_comprobante then n.fecha_comprobante else fecha_operacion end
     where id_movimiento_cc = v_mov;
    v_antes := v_antes || jsonb_build_object('movimiento_cc', to_jsonb(m));
    n.signo_cta_cte := v_signo;
  end if;

  -- Si cambió la fecha, la acompañan los movimientos propios que tenían la fecha anterior (no toca la deuda).
  -- Con el número compartido con otro comprobante no se sabe de quién son: no se tocan.
  if c.cta_cte_aplicada_at is not null and n.fecha_comprobante is distinct from c.fecha_comprobante
     and not exists (select 1 from comprobantes_compra o where o.id_comprobante <> p_id
                      and o.id_proveedor = n.id_proveedor and o.numero_comprobante = n.numero_comprobante) then
    update movimientos_cuenta_proveedor set fecha_operacion = n.fecha_comprobante
     where fecha_operacion = c.fecha_comprobante
       and id_movimiento_cc in (select t.id_movimiento_cc from comprobante_movimientos_cc(n.id_proveedor, n.numero_comprobante) t
                                 where t.clase = 'propio');
  end if;

  -- Renglones: sólo se escriben los que cambian.
  select coalesce((select lower(valor) <> 'false' from configuracion where clave = 'allow_overselling'), true) into v_sobreventa;
  for j in select * from jsonb_array_elements(coalesce(p_items, '[]'::jsonb)) loop
    select * into i from items_compra where id_item = (j ->> 'id_item')::integer and id_comprobante = p_id for update;
    if not found then raise exception 'El renglón % no es de este comprobante', j ->> 'id_item'; end if;
    ni := jsonb_populate_record(i, coalesce((
      select jsonb_object_agg(key, value) from jsonb_each(j)
       where key in ('cantidad','precio_unitario','descuento_pct','importe_total','iva_pct','perc_iibb','perc_iva',
                     'descripcion_original','factor_unidad','id_producto')
    ), '{}'::jsonb));
    continue when ni is not distinct from i;
    if (ni.cantidad is distinct from i.cantidad and ni.cantidad <= 0)
       or (ni.factor_unidad is distinct from i.factor_unidad and ni.factor_unidad <= 0)
       or (ni.precio_unitario is distinct from i.precio_unitario and ni.precio_unitario < 0)
       or (ni.importe_total is distinct from i.importe_total and ni.importe_total < 0)
       or (ni.descuento_pct is distinct from i.descuento_pct and (ni.descuento_pct < 0 or ni.descuento_pct >= 100)) then
      raise exception 'Renglón "%": importes o cantidad inválidos', i.descripcion_original;
    end if;
    if ni.id_producto is distinct from i.id_producto then
      ni.estado_coincidencia := case when ni.id_producto is null then 'PENDIENTE' else 'COINCIDENCIA' end;
    end if;

    v_old_u := i.cantidad * coalesce(nullif(i.factor_unidad, 0), 1);
    v_new_u := ni.cantidad * coalesce(nullif(ni.factor_unidad, 0), 1);
    if ni.id_producto is distinct from i.id_producto or abs(v_new_u - v_old_u) > 0.0001 then
      v_marca := 'comprobante:' || p_id || ':item:' || i.id_item;
      if i.id_producto is not null then
        select * into prod from productos where id_producto = i.id_producto for update;
        select * into st from comprobante_stock(p_id) t where t.id_producto = i.id_producto;
        select coalesce(sum(case when s.tipo_movimiento = 'ENTRADA' then s.cantidad else -s.cantidad end), 0)
          into v_marca_neto from movimientos_stock s where s.referencia_id = v_marca;
        select coalesce(sum(cantidad), 0) into v_marca_pend from ingresos_sin_confirmar where nota = v_marca;

        if v_marca_neto <> 0 or v_marca_pend <> 0 or (coalesce(st.viejo, false) and (st.neto <> 0 or st.pendiente <> 0)) then
          if ni.id_producto is distinct from i.id_producto then
            raise exception 'Renglón "%": ya ingresó stock, no se puede cambiar el producto. Corregí el efecto Stock desde la grilla o borrá el comprobante y cargalo de nuevo.', i.descripcion_original;
          end if;
          if coalesce(st.viejo, false) then
            raise exception 'Renglón "%": el stock se cargó o corrigió sin detalle por renglón; no es seguro cambiar la cantidad.', i.descripcion_original;
          end if;
          if not prod.es_fraccion and v_new_u <> trunc(v_new_u) then
            raise exception '% se maneja por unidad entera', prod.nombre;
          end if;
          if v_marca_pend <> 0 then
            if v_marca_neto <> 0 or abs(v_marca_pend - v_old_u) > 0.0001 then
              raise exception 'Renglón "%": el stock en espera no coincide con la cantidad actual; no es seguro cambiarla.', i.descripcion_original;
            end if;
            -- Todavía no entró al stock: se corrige la cantidad en espera.
            delete from ingresos_sin_confirmar where nota = v_marca
               and id <> (select min(id) from ingresos_sin_confirmar where nota = v_marca);
            update ingresos_sin_confirmar set cantidad = v_new_u where nota = v_marca;
            v_stk := v_stk || jsonb_build_object('id_item', i.id_item, 'cambio', v_new_u - v_old_u, 'en_espera', true);
          else
            if abs(v_marca_neto - v_old_u) > 0.0001 then
              raise exception 'Renglón "%": el stock ingresado (%) no coincide con la cantidad actual (%); no es seguro cambiarla.', i.descripcion_original, v_marca_neto, v_old_u;
            end if;
            if st.contado_despues then
              raise exception 'Renglón "%": % se contó a mano después de este ingreso; no es seguro ajustar el stock. Dejá la cantidad y corregí el stock con un conteo.', i.descripcion_original, prod.nombre;
            end if;
            v_delta := v_new_u - v_old_u;
            v_stock := coalesce(prod.stock_actual, 0) + v_delta;
            if v_delta < 0 and v_stock < 0 and not v_sobreventa then
              raise exception 'Renglón "%": el stock de % quedaría negativo.', i.descripcion_original, prod.nombre;
            end if;
            update productos set stock_actual = v_stock, fecha_actualizacion = now() where id_producto = prod.id_producto;
            insert into movimientos_stock (id_producto, tipo_movimiento, cantidad, stock_resultante, origen, referencia_id, usuario_responsable)
            values (prod.id_producto, case when v_delta > 0 then 'ENTRADA' else 'SALIDA' end, abs(v_delta), v_stock, 'AJUSTE_COMPRA', v_marca, v_user);
            v_stk := v_stk || jsonb_build_object('id_item', i.id_item, 'cambio', v_delta, 'en_espera', false);
          end if;
        end if;
      end if;
    end if;

    update items_compra set
      cantidad = ni.cantidad, precio_unitario = ni.precio_unitario, descuento_pct = ni.descuento_pct,
      importe_total = ni.importe_total, iva_pct = ni.iva_pct, perc_iibb = ni.perc_iibb, perc_iva = ni.perc_iva,
      descripcion_original = ni.descripcion_original, factor_unidad = ni.factor_unidad, id_producto = ni.id_producto,
      estado_coincidencia = ni.estado_coincidencia
     where id_item = i.id_item;
    v_antes := v_antes || jsonb_build_object('renglon', to_jsonb(i));
    v_despues := v_despues || jsonb_build_object('renglon', to_jsonb(ni));
  end loop;

  update comprobantes_compra set
    id_proveedor = n.id_proveedor, tipo_comprobante = n.tipo_comprobante, numero_comprobante = n.numero_comprobante,
    fecha_comprobante = n.fecha_comprobante, subtotal = n.subtotal, total_iva = n.total_iva,
    total_percepciones = n.total_percepciones, perc_iibb = n.perc_iibb, perc_iva = n.perc_iva,
    retenciones = n.retenciones, total_comprobante = n.total_comprobante, nota_revision = n.nota_revision,
    descuento = n.descuento, signo_cta_cte = n.signo_cta_cte,
    fecha_modificacion = now(), usuario_modificacion = v_user
   where id_comprobante = p_id;
  -- El trigger trg_imputa_cta_cte recalcula los efectos al cambiar tipo o proveedor: en un comprobante aprobado
  -- tienen que seguir reflejando lo que ya se aplicó. Esta segunda escritura no vuelve a disparar el trigger.
  update comprobantes_compra
     set imputa_cta_cte = c.imputa_cta_cte, imputa_stock = c.imputa_stock, imputa_costo = c.imputa_costo
   where id_comprobante = p_id;

  insert into auditoria (modulo, accion, descripcion, usuario_responsable, datos_anteriores, datos_nuevos)
  values ('COMPRAS', 'EDITAR_APROBADO',
          'Comprobante ' || c.numero_comprobante || ' (id ' || p_id || ') editado estando aprobado', v_user,
          jsonb_build_object('comprobante', to_jsonb(c), 'cambios', v_antes),
          jsonb_build_object('comprobante', to_jsonb(n), 'cambios', v_despues, 'deuda', v_deuda, 'stock', v_stk));

  return jsonb_build_object('deuda', v_deuda, 'stock', v_stk);
end $function$;

CREATE OR REPLACE FUNCTION public.es_admin()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$ select coalesce(public.rol_actual() = 'administrador', false) $function$;

CREATE OR REPLACE FUNCTION public.es_staff()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$ select coalesce(public.rol_actual() in ('vendedor','administrador'), false) $function$;

CREATE OR REPLACE FUNCTION public.evitar_comprobante_repetido()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
declare
  v_clave text := numero_comprobante_clave(new.numero_comprobante);
  v_otro record;
begin
  if v_clave is null then return new; end if;
  if tg_op = 'UPDATE'
     and new.id_proveedor is not distinct from old.id_proveedor
     and new.tipo_comprobante is not distinct from old.tipo_comprobante
     and numero_comprobante_clave(new.numero_comprobante) is not distinct from numero_comprobante_clave(old.numero_comprobante)
     and not (new.estado = 'APROBADO' and old.estado is distinct from 'APROBADO') then
    return new;
  end if;
  perform pg_advisory_xact_lock(hashtextextended(new.id_proveedor::text || '|' || new.tipo_comprobante || '|' || v_clave, 0));
  select id_comprobante, numero_comprobante, estado into v_otro
    from comprobantes_compra
   where id_proveedor = new.id_proveedor and tipo_comprobante = new.tipo_comprobante
     and id_comprobante is distinct from new.id_comprobante
     and numero_comprobante_clave(numero_comprobante) = v_clave
   order by id_comprobante limit 1;
  if found then
    raise exception 'Esta factura ya está cargada: % (comprobante %, estado %). No se puede cargar dos veces.',
      v_otro.numero_comprobante, v_otro.id_comprobante, v_otro.estado using errcode = 'P0001';
  end if;
  return new;
end $function$;

CREATE OR REPLACE FUNCTION public.expirar_pedidos_pendientes(p_horas integer DEFAULT 24)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare v record; it record; v_nuevo numeric; n integer := 0;
begin
  for v in
    select id_venta from public.ventas
    where canal = 'WEB' and estado = 'PENDIENTE'
      and fecha_venta < now() - make_interval(hours => p_horas)
      and not exists (select 1 from public.pagos p where p.id_venta = ventas.id_venta)
    for update skip locked
  loop
    for it in select id_producto, cantidad from public.items_venta where id_venta = v.id_venta loop
      update public.productos set stock_actual = stock_actual + it.cantidad, fecha_actualizacion = now()
        where id_producto = it.id_producto returning stock_actual into v_nuevo;
      insert into public.movimientos_stock (id_producto, tipo_movimiento, cantidad, stock_resultante, origen, referencia_id, usuario_responsable)
      values (it.id_producto, 'ENTRADA', it.cantidad, v_nuevo, 'EXPIRACION_PEDIDO', v.id_venta::text, 'SISTEMA');
    end loop;
    update public.ventas set estado = 'ANULADA', motivo_anulacion = 'Expirado sin pago (liberación automática)' where id_venta = v.id_venta;
    n := n + 1;
  end loop;
  return n;
end $function$;

CREATE OR REPLACE FUNCTION public.fijar_accion_proveedor_tipo(p_id_proveedor integer, p_tipo text, p_accion_cta text, p_accion_stock text, p_usuario text, p_motivo text DEFAULT NULL::text, p_accion_costo text DEFAULT 'sin_accion'::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare ant regla_impacto_proveedor%rowtype; ant_found boolean;
begin
  if p_accion_cta not in ('suma','resta','sin_accion')
     or p_accion_stock not in ('suma','resta','sin_accion')
     or p_accion_costo not in ('suma','sin_accion') then
    raise exception 'Acción inválida';
  end if;
  if not exists (select 1 from tipos_comprobante where nombre = p_tipo) then
    raise exception 'Tipo inexistente';
  end if;
  select * into ant from regla_impacto_proveedor where id_proveedor = p_id_proveedor and tipo_comprobante = p_tipo;
  ant_found := found;
  insert into regla_impacto_proveedor (id_proveedor, tipo_comprobante, accion_cta_cte, accion_stock, accion_costo, actualizado_por, actualizado_at)
  values (p_id_proveedor, p_tipo, p_accion_cta, p_accion_stock, p_accion_costo, p_usuario, now())
  on conflict (id_proveedor, tipo_comprobante) do update set
    accion_cta_cte = excluded.accion_cta_cte,
    accion_stock = excluded.accion_stock,
    accion_costo = excluded.accion_costo,
    actualizado_por = excluded.actualizado_por,
    actualizado_at = now();
  insert into regla_impacto_historial (id_proveedor, tipo_comprobante, antes_cta_cte, despues_cta_cte, antes_stock, despues_stock, usuario, motivo)
  values (p_id_proveedor, p_tipo,
          case when ant_found then ant.accion_cta_cte <> 'sin_accion' end, p_accion_cta <> 'sin_accion',
          case when ant_found then ant.accion_stock <> 'sin_accion' end, p_accion_stock <> 'sin_accion',
          p_usuario, coalesce(p_motivo, 'fijar acción ' || p_accion_cta || '/' || p_accion_stock || '/' || p_accion_costo));
  return jsonb_build_object('estado','fijado','accion_cta_cte',p_accion_cta,'accion_stock',p_accion_stock,'accion_costo',p_accion_costo);
end $function$;

CREATE OR REPLACE FUNCTION public.fijar_costo_envio(p_id_venta bigint, p_monto numeric)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if not public.tiene_permiso('pedidos') then raise exception 'No autorizado'; end if;
  if p_monto is null or p_monto < 0 then raise exception 'Monto inválido'; end if;
  update public.ventas set costo_envio = p_monto where id_venta = p_id_venta;
end $function$;

CREATE OR REPLACE FUNCTION public.fijar_precios(p_id_producto integer, p_publico numeric, p_reventa numeric)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if not public.tiene_permiso('productos.precios') then raise exception 'Sin permiso para editar precios'; end if;
  if p_publico < 0 or p_reventa < 0 then raise exception 'Precio inválido'; end if;
  update public.precios set precio_publico = p_publico, precio_reventa = p_reventa, fecha_actualizacion = now() where id_producto = p_id_producto;
  if not found then insert into public.precios (id_producto, precio_publico, precio_reventa) values (p_id_producto, p_publico, p_reventa); end if;
end $function$;

CREATE OR REPLACE FUNCTION public.get_low_stock_products()
 RETURNS TABLE(id_producto integer, nombre character varying, stock_actual numeric, stock_minimo numeric)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
    BEGIN
      RETURN QUERY
        SELECT p.id_producto, p.nombre, p.stock_actual, p.stock_minimo
          FROM public.productos p
            WHERE p.stock_actual < p.stock_minimo
                AND p.stock_minimo > 0
                    AND p.estado = 'ACTIVO'
                      ORDER BY p.stock_actual ASC;
                      END;
                      $function$;

CREATE OR REPLACE FUNCTION public.guardar_precio_venta(p_id_producto integer, p_precio_publico numeric, p_precio_reventa numeric)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if not public.tiene_permiso('productos.precios') then
    raise exception 'Sin permiso para editar precios';
  end if;

  update public.precios
     set precio_publico = p_precio_publico,
         precio_reventa = p_precio_reventa,
         fecha_actualizacion = now()
   where id_producto = p_id_producto;

  if not found then
    insert into public.precios (id_producto, precio_publico, precio_reventa, fecha_actualizacion)
    values (p_id_producto, p_precio_publico, p_precio_reventa, now());
  end if;
end $function$;

CREATE OR REPLACE FUNCTION public.guardia_campos_precios()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
declare cm boolean; pr boolean;
begin
  if auth.uid() is null or public.es_admin() then return new; end if;
  if tg_op = 'INSERT' then
    cm := new.costo_unitario <> 0 or new.margen_publico <> 0 or new.margen_reventa <> 0;
    pr := new.precio_publico <> 0 or new.precio_reventa <> 0;
  else
    cm := (new.costo_unitario, new.margen_publico, new.margen_reventa) is distinct from (old.costo_unitario, old.margen_publico, old.margen_reventa);
    pr := (new.precio_publico, new.precio_reventa) is distinct from (old.precio_publico, old.precio_reventa);
  end if;
  if cm and not public.tiene_permiso('productos.costos') then raise exception 'Sin permiso para editar costos o márgenes'; end if;
  if pr and not public.tiene_permiso('productos.precios') then raise exception 'Sin permiso para editar precios'; end if;
  return new;
end $function$;

CREATE OR REPLACE FUNCTION public.guardia_campos_productos()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
begin
  if auth.uid() is null or public.es_admin() then return new; end if;
  if tg_op = 'INSERT' then
    if not public.tiene_permiso('productos.datos') then raise exception 'Sin permiso para crear productos'; end if;
    if new.imagen_url is not null and not public.tiene_permiso('productos.imagen') then raise exception 'Sin permiso para editar la imagen'; end if;
    if new.visible_web and not public.tiene_permiso('productos.publicar') then raise exception 'Sin permiso para publicar productos'; end if;
    if (new.percepcion_pct <> 0 or new.retencion_pct <> 0) and not public.tiene_permiso('productos.costos') then raise exception 'Sin permiso para editar percepción o retención'; end if;
    return new;
  end if;
  if (new.codigo_interno, new.nombre, new.categoria, new.marca, new.descripcion, new.tiene_iva, new.es_fraccion, new.tipo_fraccion)
     is distinct from (old.codigo_interno, old.nombre, old.categoria, old.marca, old.descripcion, old.tiene_iva, old.es_fraccion, old.tipo_fraccion)
     and not public.tiene_permiso('productos.datos') then
    raise exception 'Sin permiso para editar nombre, código, categoría, marca, descripción, IVA o fraccionado';
  end if;
  if (new.percepcion_pct, new.retencion_pct) is distinct from (old.percepcion_pct, old.retencion_pct)
     and not public.tiene_permiso('productos.costos') then
    raise exception 'Sin permiso para editar percepción o retención';
  end if;
  if new.imagen_url is distinct from old.imagen_url and not public.tiene_permiso('productos.imagen') then
    raise exception 'Sin permiso para editar la imagen';
  end if;
  if new.stock_minimo is distinct from old.stock_minimo and not public.tiene_permiso('productos.stock') then
    raise exception 'Sin permiso para editar el stock mínimo';
  end if;
  if (new.visible_web, new.estado) is distinct from (old.visible_web, old.estado) and not public.tiene_permiso('productos.publicar') then
    raise exception 'Sin permiso para publicar, ocultar o activar productos';
  end if;
  return new;
end $function$;

CREATE OR REPLACE FUNCTION public.handle_new_user()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  insert into public.perfiles (id, nombre, email, rol)
  values (new.id, new.raw_user_meta_data->>'nombre', new.email, 'cliente');
  return new;
end;
$function$;

CREATE OR REPLACE FUNCTION public.ingresar_mercaderia(p_id_producto integer, p_cantidad numeric, p_nota text DEFAULT NULL::text)
 RETURNS numeric
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare prod record; v_user text; v_nuevo numeric;
begin
  if not public.tiene_permiso('ingreso') then raise exception 'No autorizado'; end if;
  if p_cantidad is null or p_cantidad <= 0 then raise exception 'La cantidad debe ser mayor a cero'; end if;
  select * into prod from public.productos where id_producto = p_id_producto for update;
  if not found then raise exception 'Producto inexistente'; end if;
  if not prod.es_fraccion and p_cantidad <> trunc(p_cantidad) then raise exception '% se maneja por unidad entera', prod.nombre; end if;
  select coalesce(nombre, auth.uid()::text) into v_user from public.perfiles where id = auth.uid();
  if prod.stock_confirmado_at is null then
    insert into public.ingresos_sin_confirmar (id_producto, cantidad, nota, usuario) values (p_id_producto, p_cantidad, p_nota, v_user);
    return prod.stock_actual;
  end if;
  v_nuevo := prod.stock_actual + p_cantidad;
  update public.productos set stock_actual = v_nuevo, fecha_actualizacion = now() where id_producto = p_id_producto;
  insert into public.movimientos_stock (id_producto, tipo_movimiento, cantidad, stock_resultante, origen, referencia_id, usuario_responsable)
  values (p_id_producto, 'ENTRADA', p_cantidad, v_nuevo, 'INGRESO', p_nota, v_user);
  return v_nuevo;
end $function$;

CREATE OR REPLACE FUNCTION public.ingresos_pendientes_resumen()
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select jsonb_build_object('filas', count(*), 'unidades', coalesce(sum(cantidad),0))
    from public.ingresos_sin_confirmar
$function$;

CREATE OR REPLACE FUNCTION public.lista_referidos()
 RETURNS TABLE(id_referido integer, creado_en timestamp with time zone, codigo text, referidor text, referido text, id_venta_referido integer, estado_venta text, descuento_referido numeric, premio_estado text, id_venta_premio integer, descuento_premio numeric)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select r.id_referido, r.creado_en, r.codigo,
         coalesce(p1.nombre, u1.email)::text, coalesce(p2.nombre, u2.email)::text,
         r.id_venta_referido, v.estado::text, r.descuento_referido, r.premio_estado, r.id_venta_premio, r.descuento_premio
  from referidos r
  left join perfiles p1 on p1.id = r.referidor left join auth.users u1 on u1.id = r.referidor
  left join perfiles p2 on p2.id = r.referido left join auth.users u2 on u2.id = r.referido
  left join ventas v on v.id_venta = r.id_venta_referido
  where public.es_staff()
  order by r.id_referido desc
$function$;

CREATE OR REPLACE FUNCTION public.marcar_archivo_impactado(p_id_comprobante integer, p_id_movimiento_cc integer)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF NOT (public.es_admin() OR public.tiene_permiso('compras')) THEN
    RAISE EXCEPTION 'No autorizado para marcar comprobantes como impactados';
  END IF;
  UPDATE public.archivos_procesados
     SET estado = 'impactado',
         id_movimiento_cc = COALESCE(p_id_movimiento_cc, id_movimiento_cc)
   WHERE id_comprobante = p_id_comprobante;
END;
$function$;

CREATE OR REPLACE FUNCTION public.marcar_envio_cobrado(p_id_venta integer, p_medio text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
begin
  update ventas
     set envio_cobrado = true,
         envio_medio = p_medio
   where id_venta = p_id_venta
     and costo_envio > 0;
  if not found then
    raise exception 'Venta sin envío cargado';
  end if;
end $function$;

CREATE OR REPLACE FUNCTION public.margen_sugerido(p_categoria text, p_es_fraccion boolean, p_tipo_fraccion text, p_cantidad_fraccion numeric)
 RETURNS numeric
 LANGUAGE plpgsql
 STABLE
AS $function$
        DECLARE
          v_cat text := regexp_replace(norm_text(p_categoria), 's$', '');
            v_margen numeric;
            BEGIN
              IF p_es_fraccion THEN
                  IF p_cantidad_fraccion IS NOT NULL AND p_cantidad_fraccion > 0 THEN
                        SELECT margen INTO v_margen
                              FROM margenes_categoria
                                    WHERE regexp_replace(norm_text(categoria), 's$', '') = v_cat
                                            AND norm_text(presentacion) = 'x' || p_cantidad_fraccion::text
                                                  LIMIT 1;
                                                      END IF;

                                                          IF v_margen IS NULL AND p_tipo_fraccion IS NOT NULL THEN
                                                                SELECT margen INTO v_margen
                                                                      FROM margenes_categoria
                                                                            WHERE regexp_replace(norm_text(categoria), 's$', '') = v_cat
                                                                                    AND norm_text(presentacion) = norm_text(p_tipo_fraccion)
                                                                                          LIMIT 1;
                                                                                              END IF;
                                                                                                ELSE
                                                                                                    SELECT margen INTO v_margen
                                                                                                        FROM margenes_categoria
                                                                                                            WHERE regexp_replace(norm_text(categoria), 's$', '') = v_cat
                                                                                                                  AND presentacion = 'No'
                                                                                                                      LIMIT 1;
                                                                                                                        END IF;

                                                                                                                          RETURN v_margen;
                                                                                                                          END;
                                                                                                                          $function$;

CREATE OR REPLACE FUNCTION public.metricas_crecimiento(p_dias integer DEFAULT 30)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare v_desde timestamptz := now() - make_interval(days => p_dias); r jsonb;
begin
  if not public.es_staff() then raise exception 'No autorizado'; end if;
  select jsonb_build_object(
    'eventos', coalesce((select jsonb_object_agg(tipo, n) from (select tipo, count(*) n from eventos_crecimiento where creado_en >= v_desde group by tipo) e), '{}'::jsonb),
    'referidos_nuevos', (select count(*) from referidos where creado_en >= v_desde),
    'referidos_que_pagaron', (select count(*) from referidos r join ventas v on v.id_venta = r.id_venta_referido
                              where r.creado_en >= v_desde and v.estado in ('PAGADA', 'ENTREGADA')),
    'ventas_referidos', (select coalesce(sum(v.total), 0) from referidos r join ventas v on v.id_venta = r.id_venta_referido
                         where r.creado_en >= v_desde and v.estado in ('PAGADA', 'ENTREGADA')),
    'descuentos_dados', (select coalesce(sum(descuento_referido), 0) from referidos where creado_en >= v_desde)
                      + (select coalesce(sum(r.descuento_premio), 0) from referidos r join ventas v on v.id_venta = r.id_venta_premio where v.fecha_venta >= v_desde),
    'premios_disponibles', (select count(*) from referidos where premio_estado = 'DISPONIBLE'),
    'clientes_con_compra', (select count(distinct id_cliente) from ventas where canal = 'WEB' and estado <> 'ANULADA' and fecha_venta >= v_desde),
    'clientes_que_repiten', (select count(*) from (select id_cliente from ventas where canal = 'WEB' and estado <> 'ANULADA'
                             group by id_cliente having count(*) >= 2 and max(fecha_venta) >= v_desde) x),
    'mascotas', (select count(*) from mascotas_cliente),
    'clientes_con_mascota', (select count(distinct user_id) from mascotas_cliente),
    'cuidados', (select count(*) from cuidados_mascota),
    'cuidados_con_recordatorio', (select count(*) from cuidados_mascota where recordar)
  ) into r;
  return r;
end $function$;

CREATE OR REPLACE FUNCTION public.mi_codigo_referido()
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare v_uid uuid := auth.uid(); v_cod text; v_base text;
begin
  if v_uid is null then raise exception 'Tenés que iniciar sesión'; end if;
  select codigo into v_cod from codigos_referido where user_id = v_uid;
  if v_cod is not null then return v_cod; end if;
  select upper(left(regexp_replace(translate(coalesce(p.nombre, split_part(u.email, '@', 1), 'DTUP'),
           'áéíóúÁÉÍÓÚñÑüÜ', 'aeiouAEIOUnNuU'), '[^A-Za-z]', '', 'g'), 5))
    into v_base from auth.users u left join perfiles p on p.id = u.id where u.id = v_uid;
  if coalesce(v_base, '') = '' then v_base := 'DTUP'; end if;
  loop
    v_cod := v_base || lpad(floor(random() * 10000)::int::text, 4, '0');
    begin
      insert into codigos_referido (user_id, codigo) values (v_uid, v_cod);
      return v_cod;
    exception when unique_violation then
      select codigo into v_cod from codigos_referido where user_id = v_uid;
      if v_cod is not null then return v_cod; end if;
    end;
  end loop;
end $function$;

CREATE OR REPLACE FUNCTION public.norm_cat(t text)
 RETURNS text
 LANGUAGE sql
 IMMUTABLE
AS $function$
  select regexp_replace(
           lower(translate(coalesce(t, ''), 'áéíóúüÁÉÍÓÚÜ', 'aeiouuAEIOUU')),
           's$', ''
         );
$function$;

CREATE OR REPLACE FUNCTION public.norm_categoria(c text)
 RETURNS text
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO 'public'
AS $function$ select regexp_replace(upper(translate(coalesce(c,''), 'áéíóúÁÉÍÓÚ', 'aeiouAEIOU')), 'S$', '') $function$;

CREATE OR REPLACE FUNCTION public.norm_text(t text)
 RETURNS text
 LANGUAGE sql
 IMMUTABLE
AS $function$
  SELECT lower(trim(regexp_replace(t, '[\u0300-\u036f]', '', 'g')));
  $function$;

CREATE OR REPLACE FUNCTION public.numero_comprobante_clave(p_numero text)
 RETURNS text
 LANGUAGE sql
 IMMUTABLE
AS $function$
  with grupos as (
    select regexp_split_to_array(
             regexp_replace(btrim(regexp_replace(coalesce(p_numero, ''), '[^0-9]+', ' ', 'g')),
                            '^([0-9]{4,5})([0-9]{8})$', '\1 \2'), ' ') as g
  )
  select case
    when coalesce(p_numero, '') ilike 'BORRADOR-%' or coalesce(p_numero, '') !~ '[0-9]' then null
    else (select string_agg(coalesce(nullif(ltrim(x, '0'), ''), '0'), '-' order by n)
            from unnest(grupos.g) with ordinality as u(x, n))
  end
  from grupos
$function$;

CREATE OR REPLACE FUNCTION public.obtener_cambios_recientes_costos(dias_atras integer DEFAULT 30)
 RETURNS TABLE(id_producto bigint, nombre_producto character varying, id_proveedor bigint, razon_social character varying, precio_anterior numeric, precio_actual numeric, fecha_anterior date, fecha_actual date, diferencia numeric, pct_cambio numeric)
 LANGUAGE sql
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
WITH costos_por_producto AS (
  SELECT 
    h.id_producto,
    h.id_proveedor,
    h.precio_unitario,
    h.fecha_documento,
    ROW_NUMBER() OVER (PARTITION BY h.id_producto, h.id_proveedor ORDER BY h.fecha_documento DESC) as rn
  FROM historial_costos_producto h
  WHERE h.fecha_documento >= CURRENT_DATE - dias_atras::INT
)
SELECT 
  p.id_producto,
  p.nombre::VARCHAR,
  prov.id_proveedor,
  prov.razon_social::VARCHAR,
  CASE WHEN c2.precio_unitario IS NOT NULL THEN c2.precio_unitario ELSE NULL END::NUMERIC,
  c1.precio_unitario::NUMERIC,
  c2.fecha_documento::DATE,
  c1.fecha_documento::DATE,
  (c1.precio_unitario - COALESCE(c2.precio_unitario, c1.precio_unitario))::NUMERIC,
  CASE 
    WHEN c2.precio_unitario IS NOT NULL THEN ((c1.precio_unitario - c2.precio_unitario) / c2.precio_unitario * 100)::NUMERIC
    ELSE 0::NUMERIC
  END::NUMERIC
FROM costos_por_producto c1
LEFT JOIN costos_por_producto c2 
  ON c1.id_producto = c2.id_producto 
  AND c1.id_proveedor = c2.id_proveedor 
  AND c1.rn = 1 AND c2.rn = 2
JOIN productos p ON c1.id_producto = p.id_producto
JOIN proveedores prov ON c1.id_proveedor = prov.id_proveedor
WHERE c1.rn = 1
ORDER BY ABS((c1.precio_unitario - COALESCE(c2.precio_unitario, c1.precio_unitario)) / COALESCE(c2.precio_unitario, c1.precio_unitario)) DESC;
$function$;

CREATE OR REPLACE FUNCTION public.obtener_historial_precios_producto(p_id_producto integer, p_limit integer DEFAULT 20)
 RETURNS TABLE(id_historial bigint, id_producto integer, precio_anterior numeric, precio_nuevo numeric, tipo_cambio character varying, porcentaje_cambio numeric, margen_anterior numeric, margen_nuevo numeric, fecha_cambio timestamp with time zone, usuario_responsable character varying, documento_ref character varying, motivo text)
 LANGUAGE plpgsql
 STABLE
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
BEGIN
  RETURN QUERY
  SELECT 
    h.id_historial,
    h.id_producto,
    h.precio_anterior,
    h.precio_nuevo,
    h.tipo_cambio,
    h.porcentaje_cambio,
    h.margen_anterior,
    h.margen_nuevo,
    h.fecha_cambio,
    h.usuario_responsable,
    h.documento_ref,
    h.motivo
  FROM historial_precios h
  WHERE h.id_producto = p_id_producto
  ORDER BY h.fecha_cambio DESC
  LIMIT p_limit;
END;
$function$;

CREATE OR REPLACE FUNCTION public.obtener_movimientos_proveedor(p_id_proveedor integer, p_limit integer DEFAULT 50, p_offset integer DEFAULT 0)
 RETURNS TABLE(id_movimiento_cc integer, tipo character varying, concepto character varying, referencia_id character varying, importe numeric, saldo_resultante numeric, usuario_responsable character varying, fecha_operacion date, fecha_registro timestamp without time zone)
 LANGUAGE plpgsql
 STABLE
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
BEGIN
  RETURN QUERY
  SELECT 
    m.id_movimiento_cc,
    m.tipo,
    m.concepto,
    m.referencia_id,
    m.importe,
    m.saldo_resultante,
    m.usuario_responsable,
    m.fecha_operacion,
    m.fecha_registro
  FROM movimientos_cuenta_proveedor m
  WHERE m.id_proveedor = p_id_proveedor
  ORDER BY m.fecha_operacion DESC, m.fecha_registro DESC
  LIMIT p_limit OFFSET p_offset;
END;
$function$;

CREATE OR REPLACE FUNCTION public.obtener_saldo_proveedor(p_id_proveedor integer)
 RETURNS TABLE(id_proveedor integer, razon_social character varying, saldo_deuda numeric, limite_credito numeric)
 LANGUAGE plpgsql
 STABLE
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
BEGIN
  RETURN QUERY
  SELECT 
    p.id_proveedor,
    p.razon_social,
    COALESCE(c.saldo_deuda, 0) AS saldo_deuda,
    COALESCE(c.saldo_deuda, 0) AS limite_credito
  FROM proveedores p
  LEFT JOIN cuentas_proveedor c ON p.id_proveedor = c.id_proveedor
  WHERE p.id_proveedor = p_id_proveedor;
END;
$function$;

CREATE OR REPLACE FUNCTION public.pct_reventa(p_categoria text)
 RETURNS numeric
 LANGUAGE plpgsql
 IMMUTABLE
AS $function$
                                                                                                                          BEGIN
                                                                                                                            IF regexp_replace(norm_text(p_categoria), 's$', '') = 'articulo' THEN RETURN 87; END IF;
                                                                                                                              RETURN 93;
                                                                                                                              END;
                                                                                                                              $function$;

CREATE OR REPLACE FUNCTION public.precio_publico(p_costo_base numeric, p_margen numeric)
 RETURNS numeric
 LANGUAGE plpgsql
 IMMUTABLE
AS $function$
                                                                                                                                                          BEGIN
                                                                                                                                                            IF p_costo_base <= 0 OR p_margen IS NULL THEN RETURN 0; END IF;
                                                                                                                                                              -- redondeo a 6 decimales antes del ceil para evitar errores de coma flotante
                                                                                                                                                                RETURN ceil(round(p_costo_base * (1 + p_margen / 100) * 1e6) / 1e6 / 100) * 100;
                                                                                                                                                                END;
                                                                                                                                                                $function$;

CREATE OR REPLACE FUNCTION public.proteger_perfil()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if auth.uid() is not null then
    if (new.rol is distinct from old.rol or new.permisos is distinct from old.permisos) and not public.es_admin() then
      raise exception 'Solo un administrador puede cambiar roles o permisos';
    end if;
    if old.id = auth.uid() and old.rol = 'administrador' and new.rol is distinct from 'administrador' then
      raise exception 'No podés quitarte el rol de administrador a vos mismo';
    end if;
  end if;
  return new;
end $function$;

CREATE OR REPLACE FUNCTION public.recalcular_precio_venta()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$
                                                                                                                                                                    DECLARE
                                                                                                                                                                      v_prod record;
                                                                                                                                                                        v_costo_con_imp numeric;
                                                                                                                                                                          v_margen numeric;
                                                                                                                                                                            v_precio_pub numeric;
                                                                                                                                                                              v_precio_rev numeric;
                                                                                                                                                                                v_margen_pub numeric;
                                                                                                                                                                                  v_margen_rev numeric;
                                                                                                                                                                                    v_ahora timestamptz := now();
                                                                                                                                                                                      v_id_producto integer := NEW.id_producto;
                                                                                                                                                                                      BEGIN
                                                                                                                                                                                        -- Traer datos de producto + precios actuales (fila ANTERIOR al update: OLD)
                                                                                                                                                                                          SELECT p.*, pr.costo_unitario, pr.precio_publico, pr.margen_publico, pr.precio_reventa, pr.margen_reventa
                                                                                                                                                                                            INTO v_prod
                                                                                                                                                                                              FROM productos p
                                                                                                                                                                                                JOIN precios pr ON pr.id_producto = p.id_producto
                                                                                                                                                                                                  WHERE p.id_producto = v_id_producto;

                                                                                                                                                                                                    IF NOT FOUND THEN
                                                                                                                                                                                                        RAISE NOTICE 'Producto % no tiene fila en precios', v_id_producto;
                                                                                                                                                                                                            RETURN NEW;
                                                                                                                                                                                                              END IF;

                                                                                                                                                                                                                -- Si costo_unitario es 0 o NULL, no recalcular (evita borrar precios)
                                                                                                                                                                                                                  IF NEW.costo_unitario IS NULL OR NEW.costo_unitario <= 0 THEN
                                                                                                                                                                                                                      RAISE NOTICE 'Producto %: costo_unitario <= 0, no recalcula', v_id_producto;
                                                                                                                                                                                                                          RETURN NEW;
                                                                                                                                                                                                                            END IF;

                                                                                                                                                                                                                              -- Es fracción SI tiene padre (igual que en reglas-precios.ts: !!id_producto_padre)
                                                                                                                                                                                                                                v_margen := margen_sugerido(
                                                                                                                                                                                                                                    v_prod.categoria,
                                                                                                                                                                                                                                        v_prod.id_producto_padre IS NOT NULL,
                                                                                                                                                                                                                                            v_prod.tipo_fraccion,
                                                                                                                                                                                                                                                v_prod.cantidad_fraccion
                                                                                                                                                                                                                                                  );

                                                                                                                                                                                                                                                    IF v_margen IS NULL THEN
                                                                                                                                                                                                                                                        RAISE NOTICE 'Producto %: sin margen en margenes_categoria (cat=%, fracc=%, tipo=%, cant=%)',
                                                                                                                                                                                                                                                              v_id_producto, v_prod.categoria, v_prod.id_producto_padre IS NOT NULL, v_prod.tipo_fraccion, v_prod.cantidad_fraccion;
                                                                                                                                                                                                                                                                  RETURN NEW;
                                                                                                                                                                                                                                                                    END IF;

                                                                                                                                                                                                                                                                      -- Calcular precio
                                                                                                                                                                                                                                                                        v_costo_con_imp := costo_con_impuestos(
                                                                                                                                                                                                                                                                            NEW.costo_unitario,
                                                                                                                                                                                                                                                                                v_prod.tiene_iva,
                                                                                                                                                                                                                                                                                    v_prod.percepcion_pct,
                                                                                                                                                                                                                                                                                        v_prod.retencion_pct
                                                                                                                                                                                                                                                                                          );
                                                                                                                                                                                                                                                                                            v_precio_pub := precio_publico(v_costo_con_imp, v_margen);
                                                                                                                                                                                                                                                                                              v_precio_rev := round(v_precio_pub * pct_reventa(v_prod.categoria) / 100);
                                                                                                                                                                                                                                                                                                v_margen_pub := CASE WHEN v_costo_con_imp > 0 THEN round(((v_precio_pub - v_costo_con_imp) / v_costo_con_imp) * 100 * 100) / 100 ELSE 0 END;
                                                                                                                                                                                                                                                                                                  v_margen_rev := CASE WHEN v_costo_con_imp > 0 THEN round(((v_precio_rev - v_costo_con_imp) / v_costo_con_imp) * 100 * 100) / 100 ELSE 0 END;

                                                                                                                                                                                                                                                                                                    -- Actualizar precios (usar NEW para que el trigger propague los cambios)
                                                                                                                                                                                                                                                                                                      NEW.precio_publico := v_precio_pub;
                                                                                                                                                                                                                                                                                                        NEW.margen_publico := v_margen_pub;
                                                                                                                                                                                                                                                                                                          NEW.precio_reventa := v_precio_rev;
                                                                                                                                                                                                                                                                                                            NEW.margen_reventa := v_margen_rev;
                                                                                                                                                                                                                                                                                                              NEW.fecha_actualizacion := v_ahora;

                                                                                                                                                                                                                                                                                                                -- Historial de precio (columnas reales de historial_precios; solo si el precio cambió)
                                                                                                                                                                                                                                                                                                                  IF v_precio_pub IS DISTINCT FROM OLD.precio_publico THEN
                                                                                                                                                                                                                                                                                                                      INSERT INTO historial_precios (
                                                                                                                                                                                                                                                                                                                            id_producto, precio_anterior, precio_nuevo, tipo_cambio,
                                                                                                                                                                                                                                                                                                                                  porcentaje_cambio, margen_anterior, margen_nuevo,
                                                                                                                                                                                                                                                                                                                                        usuario_responsable, documento_ref, motivo
                                                                                                                                                                                                                                                                                                                                            ) VALUES (
                                                                                                                                                                                                                                                                                                                                                  v_id_producto,
                                                                                                                                                                                                                                                                                                                                                        OLD.precio_publico,
                                                                                                                                                                                                                                                                                                                                                              v_precio_pub,
                                                                                                                                                                                                                                                                                                                                                                    'COMPROBANTE',
                                                                                                                                                                                                                                                                                                                                                                          CASE WHEN OLD.precio_publico > 0
                                                                                                                                                                                                                                                                                                                                                                                     THEN round(((v_precio_pub / OLD.precio_publico) - 1) * 100, 2) END,
                                                                                                                                                                                                                                                                                                                                                                                           OLD.margen_publico,
                                                                                                                                                                                                                                                                                                                                                                                                 v_margen_pub,
                                                                                                                                                                                                                                                                                                                                                                                                       'system',
                                                                                                                                                                                                                                                                                                                                                                                                             'auto_costo',
                                                                                                                                                                                                                                                                                                                                                                                                                   'Recalculo automatico por cambio de costo_unitario'
                                                                                                                                                                                                                                                                                                                                                                                                                       );
                                                                                                                                                                                                                                                                                                                                                                                                                         END IF;

                                                                                                                                                                                                                                                                                                                                                                                                                           RAISE NOTICE 'Producto %: costo=% → precio_pub=% (margen=%) precio_rev=%', v_id_producto, NEW.costo_unitario, v_precio_pub, v_margen, v_precio_rev;

                                                                                                                                                                                                                                                                                                                                                                                                                             RETURN NEW;
                                                                                                                                                                                                                                                                                                                                                                                                                             END;
                                                                                                                                                                                                                                                                                                                                                                                                                             $function$;

CREATE OR REPLACE FUNCTION public.recalcular_producto(p_id integer)
 RETURNS numeric
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  p      record;
  v_x    numeric;
  v_y    numeric;
  v_m    numeric;
  v_cat  text;
  v_pres text;
  v_iva  numeric;
  v_pub  numeric;
  v_rev  numeric;
  h      record;
  v_c    numeric;
  v_mh   numeric;
  v_ph   numeric;
  v_rh   numeric;
begin
  select * into p from productos where id_producto = p_id;
  if not found then return null; end if;

  v_x   := coalesce(p.costo_base, 0);
  v_cat := norm_cat(p.categoria);
  if v_x <= 0 then return 0; end if;

  if p.id_producto_padre is not null then
    -- Hijo: su Total ya viene prorrateado del padre (Y padre / contenido × fracción).
    v_y := round(v_x, 2);
  else
    v_iva := coalesce(p.iva_pct, case when p.tiene_iva then 21 else 0 end);
    v_y := round(v_x * (1 - coalesce(p.descuento_pct, 0) / 100
                          + v_iva / 100
                          + coalesce(p.percepcion_pct, 0) / 100
                          + coalesce(p.retencion_pct, 0) / 100), 2);
  end if;
  if v_y <= 0 then return 0; end if;

  -- Margen: entero -> fila "No"; fraccionado -> x<cantidad> y, si no existe, su tipo.
  v_m := null;
  if coalesce(p.es_fraccion, false) then
    if p.cantidad_fraccion is not null and p.cantidad_fraccion > 0 then
      v_pres := 'x' || (p.cantidad_fraccion::text);
      select margen into v_m
        from margenes_categoria
       where norm_cat(categoria) = v_cat
         and lower(trim(presentacion)) = lower(v_pres)
       limit 1;
    end if;
    if v_m is null and nullif(trim(coalesce(p.tipo_fraccion, '')), '') is not null then
      select margen into v_m
        from margenes_categoria
       where norm_cat(categoria) = v_cat
         and lower(trim(presentacion)) = lower(trim(p.tipo_fraccion))
       limit 1;
    end if;
  else
    select margen into v_m
      from margenes_categoria
     where norm_cat(categoria) = v_cat and presentacion = 'No'
     limit 1;
  end if;

  if v_m is not null then
    v_pub := ceil(round(v_y * (1 + v_m / 100), 6) / 100) * 100;
    v_rev := ceil(round(v_pub * (case when v_cat = 'articulo' then 87 else 93 end) / 100, 6) / 100) * 100;
    update precios
       set costo_unitario = v_y, precio_publico = v_pub, precio_reventa = v_rev, fecha_actualizacion = now()
     where id_producto = p_id;
    if not found then
      insert into precios (id_producto, costo_unitario, precio_publico, precio_reventa)
      values (p_id, v_y, v_pub, v_rev);
    end if;
  else
    update precios set costo_unitario = v_y, fecha_actualizacion = now() where id_producto = p_id;
    if not found then
      insert into precios (id_producto, costo_unitario) values (p_id, v_y);
    end if;
  end if;

  -- Hijos fraccionados: Total del padre / contenido × fracción; precio con el margen del hijo.
  if p.cantidad_fraccion is not null and p.cantidad_fraccion > 0 then
    for h in
      select id_producto, categoria, tipo_fraccion, cantidad_fraccion
        from productos
       where id_producto_padre = p_id
    loop
      if coalesce(h.cantidad_fraccion, 0) > 0 then
        v_c := round(v_y / p.cantidad_fraccion * h.cantidad_fraccion, 2);
        update productos set costo_base = v_c where id_producto = h.id_producto;

        v_mh := null;
        v_pres := 'x' || (h.cantidad_fraccion::text);
        select margen into v_mh
          from margenes_categoria
         where norm_cat(categoria) = norm_cat(h.categoria)
           and lower(trim(presentacion)) = lower(v_pres)
         limit 1;
        if v_mh is null and nullif(trim(coalesce(h.tipo_fraccion, '')), '') is not null then
          select margen into v_mh
            from margenes_categoria
           where norm_cat(categoria) = norm_cat(h.categoria)
             and lower(trim(presentacion)) = lower(trim(h.tipo_fraccion))
           limit 1;
        end if;

        if v_mh is not null then
          v_ph := ceil(round(v_c * (1 + v_mh / 100), 6) / 100) * 100;
          v_rh := ceil(round(v_ph * (case when norm_cat(h.categoria) = 'articulo' then 87 else 93 end) / 100, 6) / 100) * 100;
          update precios
             set costo_unitario = v_c, precio_publico = v_ph, precio_reventa = v_rh, fecha_actualizacion = now()
           where id_producto = h.id_producto;
          if not found then
            insert into precios (id_producto, costo_unitario, precio_publico, precio_reventa)
            values (h.id_producto, v_c, v_ph, v_rh);
          end if;
        else
          update precios set costo_unitario = v_c, fecha_actualizacion = now() where id_producto = h.id_producto;
        end if;
      end if;
    end loop;
  end if;

  return v_y;
end $function$;

CREATE OR REPLACE FUNCTION public.referidos_por_estado_venta()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if new.estado in ('PAGADA', 'ENTREGADA') and old.estado not in ('PAGADA', 'ENTREGADA') then
    update referidos set premio_estado = 'DISPONIBLE' where id_venta_referido = new.id_venta and premio_estado = 'ESPERANDO';
  elsif new.estado = 'ANULADA' and old.estado <> 'ANULADA' then
    delete from referidos where id_venta_referido = new.id_venta and premio_estado <> 'USADO';
    update referidos set premio_estado = 'DISPONIBLE', id_venta_premio = null, descuento_premio = 0 where id_venta_premio = new.id_venta;
  end if;
  return new;
end $function$;

CREATE OR REPLACE FUNCTION public.registrar_compra(p_id_proveedor integer, p_tipo text, p_numero text, p_fecha date, p_items jsonb, p_total_iva numeric DEFAULT 0, p_percepciones numeric DEFAULT 0)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  it jsonb; prod record; pr record; v_user text; v_id integer;
  v_sub numeric := 0; v_total numeric; v_imp numeric; v_cant numeric; v_cost numeric; v_desc numeric;
  v_nuevo numeric; v_pp numeric; v_prev numeric;
begin
  if not public.tiene_permiso('compras') then raise exception 'No autorizado'; end if;
  if not exists (select 1 from proveedores where id_proveedor = p_id_proveedor and estado = 'ACTIVO') then raise exception 'Proveedor inexistente o inactivo'; end if;
  if coalesce(trim(p_tipo),'') = '' or coalesce(trim(p_numero),'') = '' then raise exception 'Faltan tipo o número de comprobante'; end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then raise exception 'La compra no tiene ítems'; end if;
  if exists (select 1 from comprobantes_compra where id_proveedor = p_id_proveedor and tipo_comprobante = p_tipo and numero_comprobante = p_numero) then
    raise exception 'El comprobante % % ya fue registrado para este proveedor', p_tipo, p_numero; end if;
  select coalesce(nombre, auth.uid()::text) into v_user from perfiles where id = auth.uid();

  for it in select * from jsonb_array_elements(p_items) loop
    v_cant := (it->>'cantidad')::numeric; v_cost := (it->>'precio_unitario')::numeric; v_desc := coalesce((it->>'descuento_pct')::numeric, 0);
    if v_cant is null or v_cant <= 0 then raise exception 'Cantidad inválida'; end if;
    if v_cost is null or v_cost < 0 then raise exception 'Costo inválido'; end if;
    if v_desc < 0 or v_desc > 100 then raise exception 'Descuento inválido'; end if;
    v_sub := v_sub + v_cant * v_cost * (1 - v_desc/100);
  end loop;
  v_total := v_sub + coalesce(p_total_iva,0) + coalesce(p_percepciones,0);

  insert into comprobantes_compra (id_proveedor, tipo_comprobante, numero_comprobante, fecha_comprobante, subtotal, total_iva, total_percepciones, total_comprobante, estado, usuario_responsable)
  values (p_id_proveedor, p_tipo, p_numero, p_fecha, v_sub, coalesce(p_total_iva,0), coalesce(p_percepciones,0), v_total, 'APROBADO', v_user)
  returning id_comprobante into v_id;

  for it in select * from jsonb_array_elements(p_items) loop
    v_cant := (it->>'cantidad')::numeric; v_cost := (it->>'precio_unitario')::numeric; v_desc := coalesce((it->>'descuento_pct')::numeric, 0);
    v_imp := v_cant * v_cost * (1 - v_desc/100);
    select * into prod from productos where id_producto = (it->>'id_producto')::int for update;
    if not found then raise exception 'Producto inexistente'; end if;
    if not prod.es_fraccion and v_cant <> trunc(v_cant) then raise exception '% se maneja por unidad entera', prod.nombre; end if;

    insert into items_compra (id_comprobante, id_producto, descripcion_original, cantidad, precio_unitario, descuento_pct, importe_total, estado_coincidencia)
    values (v_id, prod.id_producto, prod.nombre, v_cant, v_cost, v_desc, v_imp, 'COINCIDE');

    -- costo efectivo por unidad (con descuento)
    v_cost := v_cost * (1 - v_desc/100);
    select * into pr from precios where id_producto = prod.id_producto limit 1;
    if not found then
      insert into precios (id_producto, costo_unitario, fecha_actualizacion) values (prod.id_producto, v_cost, now());
    elsif coalesce(pr.costo_unitario,0) <> v_cost then
      -- Como la planilla Prod: margen sobre el costo con IVA + percepción + retención.
      v_pp := ceil(v_cost * (1 + case when prod.tiene_iva then 0.21 else 0 end + prod.percepcion_pct/100 + prod.retencion_pct/100)
                   * (1 + coalesce(pr.margen_publico,0)/100) / 100) * 100;
      update precios set costo_unitario = v_cost,
        precio_publico  = case when coalesce(pr.margen_publico,0) > 0 then v_pp else pr.precio_publico end,
        precio_reventa  = case when coalesce(pr.margen_publico,0) > 0
                               then round(v_pp * case when public.norm_categoria(prod.categoria) = 'ARTICULO' then 0.87 else 0.93 end)
                               else pr.precio_reventa end,
        fecha_actualizacion = now()
      where id_precio = pr.id_precio;
      insert into historial_costos (id_producto, costo_anterior, costo_nuevo, origen_cambio, usuario_responsable)
      values (prod.id_producto, coalesce(pr.costo_unitario,0), v_cost, 'COMPRA', v_user);
    end if;

    v_nuevo := prod.stock_actual + v_cant;
    update productos set stock_actual = v_nuevo, fecha_actualizacion = now() where id_producto = prod.id_producto;
    insert into movimientos_stock (id_producto, tipo_movimiento, cantidad, stock_resultante, origen, referencia_id, usuario_responsable)
    values (prod.id_producto, 'ENTRADA', v_cant, v_nuevo, 'COMPRA', v_id::text, v_user);
  end loop;

  update cuentas_proveedor set saldo_deuda = coalesce(saldo_deuda,0) + v_total, fecha_actualizacion = now() where id_proveedor = p_id_proveedor;
  if not found then insert into cuentas_proveedor (id_proveedor, saldo_deuda) values (p_id_proveedor, v_total); end if;

  insert into auditoria (modulo, accion, descripcion, usuario_responsable)
  values ('COMPRAS', 'INGRESO_COMPRA', 'Compra '||p_tipo||' '||p_numero||' — Proveedor '||p_id_proveedor||' — Total $'||v_total, v_user);
  return v_id;
end $function$;

CREATE OR REPLACE FUNCTION public.registrar_evento(p_tipo text, p_id_producto integer DEFAULT NULL::integer, p_codigo text DEFAULT NULL::text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if p_tipo not in ('compartir_compra', 'compartir_oferta', 'compartir_codigo', 'visita_ref', 'repetir_pedido', 'click_reposicion') then
    raise exception 'Evento inválido';
  end if;
  insert into eventos_crecimiento (tipo, user_id, id_producto, codigo)
  values (p_tipo, auth.uid(), p_id_producto, left(upper(trim(p_codigo)), 20));
end $function$;

CREATE OR REPLACE FUNCTION public.registrar_movimiento_proveedor(p_id_proveedor integer, p_tipo text, p_importe numeric, p_medio text DEFAULT NULL::text, p_fecha date DEFAULT CURRENT_DATE, p_referencia text DEFAULT NULL::text, p_obs text DEFAULT NULL::text)
 RETURNS numeric
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare v_saldo numeric; v_nuevo numeric; v_user text; v_mov int; v_cred boolean;
begin
  if not public.tiene_permiso('proveedores') then raise exception 'No autorizado'; end if;
  if p_tipo not in ('PAGO','NOTA_CREDITO','NOTA_DEBITO') then raise exception 'Tipo inválido'; end if;
  if p_importe is null or p_importe <= 0 then raise exception 'El importe debe ser mayor a cero'; end if;
  if p_tipo = 'PAGO' and coalesce(trim(p_medio),'') = '' then raise exception 'Falta el medio de pago'; end if;
  select saldo_deuda into v_saldo from cuentas_proveedor where id_proveedor = p_id_proveedor for update;
  if not found then
    if not exists (select 1 from proveedores where id_proveedor = p_id_proveedor) then raise exception 'Proveedor inexistente'; end if;
    insert into cuentas_proveedor (id_proveedor, saldo_deuda) values (p_id_proveedor, 0); v_saldo := 0;
  end if;
  v_cred := p_tipo in ('PAGO','NOTA_CREDITO');
  v_nuevo := case when v_cred then coalesce(v_saldo,0) - p_importe else coalesce(v_saldo,0) + p_importe end;
  select coalesce(nombre, auth.uid()::text) into v_user from perfiles where id = auth.uid();
  update cuentas_proveedor set saldo_deuda = v_nuevo, fecha_actualizacion = now() where id_proveedor = p_id_proveedor;
  insert into movimientos_cuenta_proveedor (id_proveedor, tipo, concepto, referencia_id, importe, saldo_resultante, usuario_responsable, fecha_operacion)
  values (p_id_proveedor, case when v_cred then 'CREDITO' else 'DEBITO' end,
          case p_tipo when 'PAGO' then 'Pago via '||p_medio else replace(p_tipo,'_',' ')||coalesce(': '||p_obs,'') end,
          p_referencia, p_importe, v_nuevo, v_user, p_fecha)
  returning id_movimiento_cc into v_mov;
  if p_tipo = 'PAGO' then
    insert into pagos_proveedor (id_proveedor, id_movimiento_cc, medio_pago, monto, numero_referencia, fecha_pago, observaciones, usuario_responsable)
    values (p_id_proveedor, v_mov, p_medio, p_importe, p_referencia, p_fecha, p_obs, v_user);
  end if;
  insert into auditoria (modulo, accion, descripcion, usuario_responsable)
  values ('PROVEEDORES', p_tipo, p_tipo||' $'||p_importe||' proveedor '||p_id_proveedor||'. Saldo $'||coalesce(v_saldo,0)||' → $'||v_nuevo, v_user);
  return v_nuevo;
end $function$;

CREATE OR REPLACE FUNCTION public.reposiciones(p_todas boolean DEFAULT false)
 RETURNS TABLE(id_mascota integer, mascota text, especie text, id_producto integer, producto text, ultima_compra date, fecha_estimada date, dias_restantes integer, cliente text, telefono text)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select r.id_mascota, r.mascota, r.especie, r.id_producto, r.producto, r.ultima_compra, r.fecha_estimada, r.dias_restantes,
         case when p_todas then r.cliente end, case when p_todas then r.telefono end
  from _reposiciones_base() r
  where (not p_todas and r.user_id = auth.uid()) or (p_todas and public.es_staff())
  order by r.fecha_estimada
$function$;

CREATE OR REPLACE FUNCTION public.reposiciones_para_avisar(p_dias integer)
 RETURNS TABLE(user_id uuid, id_mascota integer, mascota text, id_producto integer, producto text, dias_restantes integer)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
#variable_conflict use_column
begin
  return query
  with a as (
    select r.* from _reposiciones_base() r
    where r.dias_restantes <= p_dias and r.dias_restantes >= -7
      and (r.ultimo_aviso is null or r.ultimo_aviso < r.fecha_estimada - p_dias)
  ), marcadas as (
    update mascotas_cliente m set ultimo_aviso = (now() at time zone 'America/Argentina/Buenos_Aires')::date
    from a where m.id_mascota = a.id_mascota returning m.id_mascota
  )
  select a.user_id, a.id_mascota, a.mascota, a.id_producto, a.producto, a.dias_restantes from a
  where a.id_mascota in (select id_mascota from marcadas);
end $function$;

CREATE OR REPLACE FUNCTION public.resolver_comprobante(p_id integer, p_accion text, p_nota text DEFAULT NULL::text, p_cta_cte boolean DEFAULT NULL::boolean, p_stock boolean DEFAULT NULL::boolean, p_costo boolean DEFAULT NULL::boolean)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_user text;
  v_estado text;
  v_ant numeric;
  v_ant_d numeric;
  v_c int := 0;
  r record;
begin
  if not public.es_admin() then raise exception 'No autorizado'; end if;
  if p_accion not in ('APROBAR','REVISAR') then raise exception 'Accion invalida'; end if;
  select estado into v_estado from comprobantes_compra where id_comprobante = p_id for update;
  if not found then raise exception 'Comprobante inexistente'; end if;
  if v_estado not in ('CARGADO','REVISAR','BORRADOR') then raise exception 'El comprobante ya esta en estado %', v_estado; end if;
  select coalesce(nombre, auth.uid()::text) into v_user from perfiles where id = auth.uid();
  update comprobantes_compra
     set estado = case when p_accion = 'APROBAR' then 'APROBADO' else 'REVISAR' end,
         nota_revision = nullif(trim(coalesce(p_nota, '')), ''),
         imputa_cta_cte = coalesce(p_cta_cte, imputa_cta_cte),
         imputa_stock = coalesce(p_stock, imputa_stock),
         imputa_costo = coalesce(p_costo, imputa_costo),
         aprobado_por = case when p_accion = 'APROBAR' then v_user else aprobado_por end,
         fecha_aprobacion = case when p_accion = 'APROBAR' then now() else fecha_aprobacion end
   where id_comprobante = p_id;

  if p_accion = 'APROBAR' and coalesce(p_costo, coalesce((select imputa_costo from comprobantes_compra where id_comprobante = p_id), true)) then
    for r in
      select distinct on (i.id_producto) i.id_producto, i.id_item,
             round(i.precio_unitario / coalesce(nullif(i.factor_unidad, 0), 1), 2) as x_bruto,
             round((1 - i.importe_total / nullif(i.precio_unitario * i.cantidad, 0)) * 100, 2) as d_pct,
             round(i.importe_total / nullif(i.cantidad, 0) / coalesce(nullif(i.factor_unidad, 0), 1), 2) as neto
        from items_compra i
        join comprobantes_compra c using (id_comprobante)
        join productos p on p.id_producto = i.id_producto
       where i.id_comprobante = p_id
         and i.id_producto is not null and i.cantidad > 0 and i.importe_total > 0 and i.precio_unitario > 0
         and c.tipo_comprobante !~~* 'NOTA_%'
         and i.importe_total / i.cantidad >= 5
       order by i.id_producto, i.id_item desc
    loop
      select nullif(costo_base, 0), descuento_pct into v_ant, v_ant_d from productos where id_producto = r.id_producto;
      if v_ant is distinct from r.x_bruto or coalesce(v_ant_d, 0) is distinct from coalesce(r.d_pct, 0) then
        update productos
           set costo_base = r.x_bruto,
               descuento_pct = case when coalesce(r.d_pct, 0) > 0 and coalesce(r.d_pct, 0) <= 40 then r.d_pct else descuento_pct end
         where id_producto = r.id_producto;
        perform recalcular_producto(r.id_producto);
        insert into historial_costos (id_producto, costo_anterior, costo_nuevo, origen_cambio, usuario_responsable)
          values (r.id_producto, coalesce(v_ant, 0), r.x_bruto,
                  'COMPRA ' || (select numero_comprobante from comprobantes_compra where id_comprobante = p_id), v_user);
        v_c := v_c + 1;
      end if;
    end loop;
    -- jsonb, NO timestamp
    update comprobantes_compra
       set confirmacion_costos = jsonb_build_object('aplicado', true, 'fecha', now(), 'usuario', v_user, 'productos', v_c)
     where id_comprobante = p_id
       and (confirmacion_costos is null or confirmacion_costos = 'null'::jsonb);
  end if;

  return case when p_accion = 'APROBAR' then 'APROBADO' else 'REVISAR' end;
end $function$;

CREATE OR REPLACE FUNCTION public.revision_comprobantes(p_estados text[] DEFAULT ARRAY['CARGADO'::text, 'REVISAR'::text])
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if not public.es_admin() then raise exception 'No autorizado'; end if;
  return coalesce((
    select jsonb_agg(row_to_json(t) order by t.fecha_comprobante desc, t.id_comprobante desc)
      from (
        select c.id_comprobante, c.estado, c.tipo_comprobante, c.numero_comprobante, c.fecha_comprobante,
               c.subtotal, c.total_iva, c.total_percepciones, c.total_comprobante, c.nota_revision,
               c.imputa_cta_cte, c.imputa_stock, c.imputa_costo,
               p.razon_social as proveedor, p.cuit as proveedor_cuit,
               (select a.id_archivo_drive from archivos_procesados a where a.id_comprobante = c.id_comprobante limit 1) as id_archivo_drive,
               (select a.nombre from archivos_procesados a where a.id_comprobante = c.id_comprobante limit 1) as nombre_archivo,
               (select coalesce(jsonb_agg(jsonb_build_object('id_item', i.id_item, 'codigo', i.codigo_proveedor, 'descripcion', i.descripcion_original, 'cantidad', i.cantidad, 'precio', i.precio_unitario, 'dto', i.descuento_pct, 'importe', i.importe_total) order by i.id_item), '[]'::jsonb)
                  from items_compra i where i.id_comprobante = c.id_comprobante) as items
          from comprobantes_compra c
          left join proveedores p on p.id_proveedor = c.id_proveedor
         where c.estado = any(p_estados)
      ) t
  ), '[]'::jsonb);
end $function$;

CREATE OR REPLACE FUNCTION public.rol_actual()
 RETURNS text
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$ select rol from public.perfiles where id = auth.uid() $function$;

CREATE OR REPLACE FUNCTION public.saldo_cta_cte_calculado(p_id integer)
 RETURNS numeric
 LANGUAGE sql
 STABLE
AS $function$
  select round(coalesce((select saldo from public.saldo_inicial_proveedor where id_proveedor = p_id), 0)
    + coalesce((select sum(case when m.tipo = 'DEBITO' then abs(m.importe) else -abs(m.importe) end)
        from public.movimientos_cuenta_proveedor m
        where m.id_proveedor = p_id
          and m.fecha_operacion > coalesce((select fecha_corte from public.saldo_inicial_proveedor where id_proveedor = p_id), date '1900-01-01')), 0), 2)
$function$;

CREATE OR REPLACE FUNCTION public.signo_cta_cte_comprobante(p_id_proveedor integer, p_tipo text)
 RETURNS smallint
 LANGUAGE sql
 STABLE
 SET search_path TO 'public'
AS $function$
  select coalesce(
    (select case accion_cta_cte when 'suma' then 1 when 'resta' then -1 else 0 end::smallint
       from regla_impacto_proveedor
      where id_proveedor = p_id_proveedor and tipo_comprobante = p_tipo),
    0::smallint)
$function$;

CREATE OR REPLACE FUNCTION public.tiene_permiso(p text)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select coalesce((select rol = 'administrador' or (rol = 'vendedor' and p = any(permisos))
                   from public.perfiles where id = auth.uid()), false)
$function$;

CREATE OR REPLACE FUNCTION public.validar_costos_producto(p_id_producto integer)
 RETURNS TABLE(id_producto integer, codigo_interno character varying, nombre character varying, costo_bd numeric, costo_comprobante numeric, diferencia_pct numeric, tiene_descrepancia boolean, ultimo_comprobante_fecha date)
 LANGUAGE plpgsql
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
BEGIN
  RETURN QUERY
  SELECT 
    p.id_producto,
    p.codigo_interno,
    p.nombre,
    pr.costo_unitario as costo_bd,
    ic.precio_unitario as costo_comprobante,
    CASE 
      WHEN ic.precio_unitario = 0 THEN NULL::NUMERIC
      ELSE ROUND(((pr.costo_unitario - ic.precio_unitario) / ic.precio_unitario * 100)::NUMERIC, 2)
    END as diferencia_pct,
    CASE 
      WHEN pr.costo_unitario != ic.precio_unitario THEN TRUE
      ELSE FALSE
    END as tiene_descrepancia,
    cc.fecha_comprobante as ultimo_comprobante_fecha
  FROM productos p
  LEFT JOIN precios pr ON p.id_producto = pr.id_producto
  LEFT JOIN (
    SELECT id_producto, precio_unitario, id_comprobante
    FROM items_compra 
    WHERE estado_coincidencia IN ('COINCIDENCIA', 'COINCIDE')
    ORDER BY id_item DESC
    LIMIT 1
  ) ic ON p.id_producto = ic.id_producto
  LEFT JOIN comprobantes_compra cc ON ic.id_comprobante = cc.id_comprobante
  WHERE p.id_producto = p_id_producto;
END;
$function$;

CREATE OR REPLACE FUNCTION public.validar_todos_costos()
 RETURNS TABLE(id_producto integer, codigo_interno character varying, nombre character varying, costo_bd numeric, costo_comprobante numeric, diferencia_pct numeric, tiene_descrepancia boolean, ultimo_comprobante_fecha date)
 LANGUAGE plpgsql
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
BEGIN
  RETURN QUERY
  SELECT 
    p.id_producto,
    p.codigo_interno,
    p.nombre,
    pr.costo_unitario as costo_bd,
    ic.precio_unitario as costo_comprobante,
    CASE 
      WHEN ic.precio_unitario = 0 THEN NULL::NUMERIC
      ELSE ROUND(((pr.costo_unitario - ic.precio_unitario) / ic.precio_unitario * 100)::NUMERIC, 2)
    END as diferencia_pct,
    CASE 
      WHEN pr.costo_unitario != ic.precio_unitario THEN TRUE
      ELSE FALSE
    END as tiene_descrepancia,
    cc.fecha_comprobante as ultimo_comprobante_fecha
  FROM productos p
  LEFT JOIN precios pr ON p.id_producto = pr.id_producto
  LEFT JOIN LATERAL (
    SELECT id_producto, precio_unitario, id_comprobante
    FROM items_compra 
    WHERE items_compra.id_producto = p.id_producto
    AND estado_coincidencia IN ('COINCIDENCIA', 'COINCIDE')
    ORDER BY id_item DESC
    LIMIT 1
  ) ic ON TRUE
  LEFT JOIN comprobantes_compra cc ON ic.id_comprobante = cc.id_comprobante
  ORDER BY p.id_producto ASC;
END;
$function$;

CREATE OR REPLACE FUNCTION public.vincular_duplicados(p_id_proveedor integer, p_descripcion text, p_id_producto integer, p_excluir_item integer)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
DECLARE
  v_count INTEGER;
BEGIN
  WITH actualizados AS (
    UPDATE items_compra ic
    SET id_producto = p_id_producto,
        estado_coincidencia = 'MANUAL'
    FROM comprobantes_compra cc
    WHERE ic.id_comprobante = cc.id_comprobante
      AND cc.id_proveedor = p_id_proveedor
      AND ic.descripcion_original = p_descripcion
      AND ic.id_producto IS NULL
      AND ic.id_item != p_excluir_item
      AND ic.estado_coincidencia NOT IN ('CREAR_NUEVO', 'IGNORAR', 'DESCARTADO')
    RETURNING ic.id_item
  )
  SELECT count(*) INTO v_count FROM actualizados;
  RETURN v_count;
END;
$function$;

CREATE UNIQUE INDEX acciones_item_pkey ON public.acciones_item USING btree (nombre);

CREATE UNIQUE INDEX ajustes_saldo_proveedor_pkey ON public.ajustes_saldo_proveedor USING btree (id_proveedor);

CREATE UNIQUE INDEX ajustes_stock_pkey ON public.ajustes_stock USING btree (id_ajuste);

CREATE UNIQUE INDEX alertas_stock_id_producto_key ON public.alertas_stock USING btree (id_producto);

CREATE UNIQUE INDEX alertas_stock_pkey ON public.alertas_stock USING btree (id_alerta);

CREATE UNIQUE INDEX alias_producto_proveedor_pkey ON public.alias_producto_proveedor USING btree (id_alias);

CREATE UNIQUE INDEX alias_proveedor_descripcion_unica ON public.alias_producto_proveedor USING btree (id_proveedor, descripcion_original);

CREATE UNIQUE INDEX archivos_procesados_nuevo_pkey ON public.archivos_procesados_nuevo USING btree (id_archivo_drive);

CREATE UNIQUE INDEX archivos_procesados_pkey ON public.archivos_procesados USING btree (id_archivo_drive);

CREATE UNIQUE INDEX asistente_comandos_frase_norm_key ON public.asistente_comandos USING btree (frase_norm);

CREATE UNIQUE INDEX asistente_comandos_pkey ON public.asistente_comandos USING btree (id);

CREATE UNIQUE INDEX asistente_fallos_pkey ON public.asistente_fallos USING btree (id);

CREATE UNIQUE INDEX asistente_instrucciones_pkey ON public.asistente_instrucciones USING btree (id);

CREATE UNIQUE INDEX asistente_registro_pkey ON public.asistente_registro USING btree (id);

CREATE UNIQUE INDEX asistente_tareas_pkey ON public.asistente_tareas USING btree (id);

CREATE UNIQUE INDEX auditoria_pkey ON public.auditoria USING btree (id_auditoria);

CREATE UNIQUE INDEX avisos_pkey ON public.avisos USING btree (id_aviso);

CREATE UNIQUE INDEX catalogos_envio_pkey ON public.catalogos_envio USING btree (id);

CREATE UNIQUE INDEX clientes_pkey ON public.clientes USING btree (id_cliente);

CREATE INDEX clientes_user_id_idx ON public.clientes USING btree (user_id);

CREATE UNIQUE INDEX clientes_user_id_key ON public.clientes USING btree (user_id);

CREATE UNIQUE INDEX codigos_referido_codigo_key ON public.codigos_referido USING btree (codigo);

CREATE UNIQUE INDEX codigos_referido_pkey ON public.codigos_referido USING btree (user_id);

CREATE UNIQUE INDEX comprobantes_compra_id_proveedor_tipo_comprobante_numero_co_key ON public.comprobantes_compra USING btree (id_proveedor, tipo_comprobante, numero_comprobante);

CREATE UNIQUE INDEX comprobantes_compra_nuevo_pkey ON public.comprobantes_compra_nuevo USING btree (id_comprobante);

CREATE UNIQUE INDEX comprobantes_compra_nuevo_unico ON public.comprobantes_compra_nuevo USING btree (id_proveedor, tipo_comprobante, numero_comprobante);

CREATE UNIQUE INDEX comprobantes_compra_pkey ON public.comprobantes_compra USING btree (id_comprobante);

CREATE UNIQUE INDEX configuracion_pkey ON public.configuracion USING btree (clave);

CREATE UNIQUE INDEX configuraciones_mapeo_id_proveedor_nombre_mapeo_key ON public.configuraciones_mapeo USING btree (id_proveedor, nombre_mapeo);

CREATE UNIQUE INDEX configuraciones_mapeo_pkey ON public.configuraciones_mapeo USING btree (id_mapeo);

CREATE UNIQUE INDEX confirmaciones_pkey ON public.confirmaciones USING btree (id_confirmacion);

CREATE UNIQUE INDEX costos_baja_decision_pkey ON public.costos_baja_decision USING btree (id);

CREATE INDEX costos_baja_decision_producto ON public.costos_baja_decision USING btree (id_producto, fecha_fuente);

CREATE UNIQUE INDEX cuentas_proveedor_id_proveedor_key ON public.cuentas_proveedor USING btree (id_proveedor);

CREATE UNIQUE INDEX cuentas_proveedor_pkey ON public.cuentas_proveedor USING btree (id_cuenta);

CREATE INDEX cuidados_mascota_mascota ON public.cuidados_mascota USING btree (id_mascota);

CREATE UNIQUE INDEX cuidados_mascota_pkey ON public.cuidados_mascota USING btree (id_cuidado);

CREATE UNIQUE INDEX eventos_crecimiento_pkey ON public.eventos_crecimiento USING btree (id);

CREATE INDEX eventos_crecimiento_tipo ON public.eventos_crecimiento USING btree (tipo, creado_en);

CREATE UNIQUE INDEX historial_costos_pkey ON public.historial_costos USING btree (id_historial);

CREATE UNIQUE INDEX historial_costos_producto_id_producto_id_proveedor_precio_u_key ON public.historial_costos_producto USING btree (id_producto, id_proveedor, precio_unitario, fecha_documento);

CREATE UNIQUE INDEX historial_costos_producto_pkey ON public.historial_costos_producto USING btree (id_historial);

CREATE UNIQUE INDEX historial_precios_pkey ON public.historial_precios USING btree (id_historial);

CREATE INDEX idx_ajustes_fecha ON public.ajustes_stock USING btree (fecha_registro DESC);

CREATE INDEX idx_ajustes_producto ON public.ajustes_stock USING btree (id_producto);

CREATE INDEX idx_alertas_activa ON public.alertas_stock USING btree (activa);

CREATE INDEX idx_alias_producto ON public.alias_producto_proveedor USING btree (id_producto);

CREATE INDEX idx_archivos_procesados_numero ON public.archivos_procesados USING btree (numero_comprobante);

CREATE INDEX idx_auditoria_modulo ON public.auditoria USING btree (modulo, fecha_registro DESC);

CREATE INDEX idx_avisos_comprobante ON public.avisos USING btree (id_comprobante);

CREATE INDEX idx_avisos_estado ON public.avisos USING btree (estado);

CREATE INDEX idx_comprobantes_imputa ON public.comprobantes_compra USING btree (imputa_cta_cte);

CREATE INDEX idx_comprobantes_proveedor ON public.comprobantes_compra USING btree (id_proveedor);

CREATE INDEX idx_historial_fecha ON public.historial_costos_producto USING btree (fecha_documento DESC);

CREATE INDEX idx_historial_producto_proveedor ON public.historial_costos_producto USING btree (id_producto, id_proveedor, fecha_documento DESC);

CREATE INDEX idx_items_archivo_url ON public.items_compra USING btree (archivo_pdf_url) WHERE (archivo_pdf_url IS NOT NULL);

CREATE INDEX idx_items_comprobante ON public.items_compra USING btree (id_comprobante);

CREATE INDEX idx_items_venta_prod ON public.items_venta USING btree (id_producto);

CREATE INDEX idx_mapeos_proveedor ON public.configuraciones_mapeo USING btree (id_proveedor);

CREATE INDEX idx_mov_cc_fecha ON public.movimientos_cuenta_proveedor USING btree (fecha_operacion DESC);

CREATE INDEX idx_mov_cc_proveedor ON public.movimientos_cuenta_proveedor USING btree (id_proveedor);

CREATE INDEX idx_movimientos_credito ON public.movimientos_cuenta_proveedor USING btree (id_proveedor, es_credito);

CREATE INDEX idx_movimientos_producto ON public.movimientos_stock USING btree (id_producto);

CREATE INDEX idx_movimientos_proveedor_fecha ON public.movimientos_cuenta_proveedor USING btree (id_proveedor, fecha_operacion DESC);

CREATE INDEX idx_pagos_prov ON public.pagos_proveedor USING btree (id_proveedor);

CREATE INDEX idx_pagos_venta ON public.pagos USING btree (id_venta);

CREATE INDEX idx_productos_categoria ON public.productos USING btree (categoria);

CREATE INDEX idx_productos_estado ON public.productos USING btree (estado);

CREATE INDEX idx_productos_insumo ON public.productos USING btree (es_insumo) WHERE es_insumo;

CREATE INDEX idx_productos_vencimiento ON public.productos USING btree (vencimiento) WHERE (vencimiento IS NOT NULL);

CREATE INDEX idx_saphirus_catalogo_ean ON public.saphirus_catalogo USING btree (lower(ean));

CREATE INDEX idx_saphirus_catalogo_producto ON public.saphirus_catalogo USING btree (id_producto);

CREATE INDEX idx_saphirus_catalogo_sku ON public.saphirus_catalogo USING btree (lower(sku));

CREATE INDEX idx_ventas_cliente ON public.ventas USING btree (id_cliente);

CREATE INDEX idx_ventas_fecha ON public.ventas USING btree (fecha_venta DESC);

CREATE UNIQUE INDEX imagen_candidatas_id_producto_url_key ON public.imagen_candidatas USING btree (id_producto, url);

CREATE UNIQUE INDEX imagen_candidatas_pkey ON public.imagen_candidatas USING btree (id);

CREATE UNIQUE INDEX ingresos_sin_confirmar_pkey ON public.ingresos_sin_confirmar USING btree (id);

CREATE UNIQUE INDEX items_compra_nuevo_pkey ON public.items_compra_nuevo USING btree (id_item);

CREATE UNIQUE INDEX items_compra_pkey ON public.items_compra USING btree (id_item);

CREATE UNIQUE INDEX items_venta_pkey ON public.items_venta USING btree (id_item_venta);

CREATE UNIQUE INDEX listas_importadas_pkey ON public.listas_importadas USING btree (id_lista_importada);

CREATE INDEX listas_importadas_proveedor_idx ON public.listas_importadas USING btree (id_proveedor, fecha_lista DESC);

CREATE UNIQUE INDEX margenes_categoria_categoria_presentacion_key ON public.margenes_categoria USING btree (categoria, presentacion);

CREATE UNIQUE INDEX margenes_categoria_pkey ON public.margenes_categoria USING btree (id_margen);

CREATE UNIQUE INDEX mascotas_cliente_pkey ON public.mascotas_cliente USING btree (id_mascota);

CREATE INDEX mascotas_cliente_user ON public.mascotas_cliente USING btree (user_id);

CREATE UNIQUE INDEX medios_pago_nombre_key ON public.medios_pago USING btree (nombre);

CREATE UNIQUE INDEX medios_pago_pkey ON public.medios_pago USING btree (id_medio);

CREATE UNIQUE INDEX movimientos_cuenta_proveedor_nuevo_pkey ON public.movimientos_cuenta_proveedor_nuevo USING btree (id_movimiento_cc);

CREATE UNIQUE INDEX movimientos_cuenta_proveedor_pkey ON public.movimientos_cuenta_proveedor USING btree (id_movimiento_cc);

CREATE UNIQUE INDEX movimientos_stock_pkey ON public.movimientos_stock USING btree (id_movimiento);

CREATE UNIQUE INDEX mp_transacciones_payment_id_key ON public.mp_transacciones USING btree (payment_id);

CREATE UNIQUE INDEX mp_transacciones_pkey ON public.mp_transacciones USING btree (id);

CREATE INDEX ofertas_id_producto_idx ON public.ofertas USING btree (id_producto);

CREATE UNIQUE INDEX ofertas_pkey ON public.ofertas USING btree (id_oferta);

CREATE UNIQUE INDEX pagos_pkey ON public.pagos USING btree (id_pago);

CREATE UNIQUE INDEX pagos_proveedor_pkey ON public.pagos_proveedor USING btree (id_pago_prov);

CREATE UNIQUE INDEX perfil_lista_proveedor_pkey ON public.perfil_lista_proveedor USING btree (id_proveedor);

CREATE UNIQUE INDEX perfiles_pkey ON public.perfiles USING btree (id);

CREATE UNIQUE INDEX precios_id_producto_key ON public.precios USING btree (id_producto);

CREATE UNIQUE INDEX precios_pkey ON public.precios USING btree (id_precio);

CREATE INDEX productos_codigo_ean_idx ON public.productos USING btree (codigo_ean) WHERE (codigo_ean IS NOT NULL);

CREATE UNIQUE INDEX productos_codigo_interno_key ON public.productos USING btree (codigo_interno);

CREATE INDEX productos_id_proveedor_idx ON public.productos USING btree (id_proveedor);

CREATE UNIQUE INDEX productos_pkey ON public.productos USING btree (id_producto);

CREATE INDEX productos_receta_idx ON public.productos USING btree (receta_id_producto) WHERE (receta_id_producto IS NOT NULL);

CREATE INDEX propuestas_compra_id_producto_idx ON public.propuestas_compra USING btree (id_producto);

CREATE UNIQUE INDEX propuestas_compra_pkey ON public.propuestas_compra USING btree (id_propuesta);

CREATE UNIQUE INDEX propuestas_mapeo_pkey ON public.propuestas_mapeo USING btree (id_propuesta);

CREATE UNIQUE INDEX proveedores_cuit_key ON public.proveedores USING btree (cuit);

CREATE UNIQUE INDEX proveedores_nuevo_cuit_key ON public.proveedores_nuevo USING btree (cuit);

CREATE UNIQUE INDEX proveedores_nuevo_pkey ON public.proveedores_nuevo USING btree (id_proveedor);

CREATE UNIQUE INDEX proveedores_pkey ON public.proveedores USING btree (id_proveedor);

CREATE UNIQUE INDEX push_suscripciones_pkey ON public.push_suscripciones USING btree (endpoint);

CREATE INDEX push_suscripciones_user ON public.push_suscripciones USING btree (user_id);

CREATE UNIQUE INDEX referidos_pkey ON public.referidos USING btree (id_referido);

CREATE UNIQUE INDEX referidos_referido_key ON public.referidos USING btree (referido);

CREATE INDEX referidos_referidor ON public.referidos USING btree (referidor, premio_estado);

CREATE UNIQUE INDEX regla_impacto_historial_pkey ON public.regla_impacto_historial USING btree (id);

CREATE UNIQUE INDEX regla_impacto_proveedor_pkey ON public.regla_impacto_proveedor USING btree (id_proveedor, tipo_comprobante);

CREATE UNIQUE INDEX saldo_inicial_proveedor_pkey ON public.saldo_inicial_proveedor USING btree (id_proveedor);

CREATE UNIQUE INDEX saphirus_catalogo_pkey ON public.saphirus_catalogo USING btree (id);

CREATE UNIQUE INDEX saphirus_catalogo_unico ON public.saphirus_catalogo USING btree (id_producto, aroma, tamano);

CREATE UNIQUE INDEX tipos_comprobante_nombre_key ON public.tipos_comprobante USING btree (nombre);

CREATE UNIQUE INDEX tipos_comprobante_pkey ON public.tipos_comprobante USING btree (id);

CREATE UNIQUE INDEX usuarios_autorizados_email_key ON public.usuarios_autorizados USING btree (email);

CREATE UNIQUE INDEX usuarios_autorizados_pkey ON public.usuarios_autorizados USING btree (id_usuario);

CREATE INDEX ventas_en_registro_idx ON public.ventas USING btree (en_registro) WHERE ((canal)::text = 'WEB'::text);

CREATE INDEX ventas_id_medio_pedido_idx ON public.ventas USING btree (id_medio_pedido);

CREATE UNIQUE INDEX ventas_mp_payment_id_uq ON public.ventas USING btree (mp_payment_id) WHERE (mp_payment_id IS NOT NULL);

CREATE UNIQUE INDEX ventas_operacion_id_key ON public.ventas USING btree (operacion_id);

CREATE UNIQUE INDEX ventas_pkey ON public.ventas USING btree (id_venta);

CREATE UNIQUE INDEX vinculo_lista_proveedor_id_proveedor_tipo_clave_key ON public.vinculo_lista_proveedor USING btree (id_proveedor, tipo, clave);

CREATE UNIQUE INDEX vinculo_lista_proveedor_pkey ON public.vinculo_lista_proveedor USING btree (id_vinculo);
