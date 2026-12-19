# Panel De Todo Un Poquito (primer panel real)

Copia del código publicado en Cloudflare (worker `dtup-panel`, cuenta Detodounpoquito.ly@gmail.com's Account), 19/12/2026.
Trabaja sobre la base real (Supabase dtup-petshop): ventas de mostrador, stock y precios reales.

- Perfiles: tabla `public.panel_perfiles` (absoluta, administrador, vendedor_a, vendedor_b). No toca `perfiles` de la web.
- Vendedor A: Vender y Mis ventas. Vendedor B: además Stock rápido. Administrador y Total: Vender, Ventas de todos y Stock rápido.
- Funciones: panel_yo, panel_vender_datos, panel_crear_venta (Público/Reventa, descuenta stock), panel_ventas, panel_estado_venta (Anulada devuelve stock), panel_contar_stock.

## 19/12 — Vender sobre la vista de la tienda (pedido de Ly)
- Vender igual que la tienda: categorías al costado (mismas reglas que lib/secciones-tienda.ts), tarjetas con foto, fraccionados dentro de la tarjeta del producto padre con su botón +.
- Botón "Venta" fijo abajo a la derecha (cantidad y total); abre la venta al costado.
- Vendedor A: solo precio público (la base lo bloquea en panel_crear_venta y no le manda precios de reventa).
- El script del navegador va como texto JSON (JSON.stringify): ya no importan las barras invertidas.
- sha256 worker.js: f2fc713aacaceb9e1fe5563f7c72bd477f1d441cefec454f8e4be6df89100202

## 19/12 — Tarjeta de Stock rápido (captura de Ly)
- Tarjeta: foto, Categoría y Sección debajo de la foto, nombre, precio público grande y reventa chico, "Stock" con − cantidad + (se guarda solo al rato de tocar, o al escribir), abajo fecha y hora del último cambio y quién lo hizo.
- Las fracciones (productos con padre) no aparecen ni llevan stock; la base lo rechaza en panel_contar_stock.
- sha256 worker.js: 9fe30d937b54bc7428e0a4c318afed0acfa5291c50c9a48afd6dfb219ed343b5

## 19/12 — Sección y categoría con botones (Ly: "Cambiarlas con botones" + captura)
- Abajo de cada tarjeta de Stock rápido: "Sección: … ▾" y "Categoría: … ▾"; un toque despliega botones de un toque y se guarda (panel_editar_producto, con auditoría).
- Categoría cambia productos.categoria (la usa también la tienda). Sección se guarda en productos.seccion como clave (ej. perros-alimentos); el panel la usa por encima de la regla por nombre; "Automática" la borra. La tienda en uso todavía arma las secciones por el nombre.
- Usuario del último cambio con nombre corto (perfiles.nombre).
- sha256 worker.js: 4b273a537fb92a22fcd14f5ef34e51467d81320318c51ff6568268ff5ca09bf5

## 19/12 — Menú lateral y diseño nuevo (Ly por llamada)
- Vender, Ventas/Mis ventas y Stock rápido pasan a un menú lateral (en tablet angosta se abre con el botón Menú). Diseño más moderno, blanco/gris/negro.
- sha256 worker.js: 93fccd65f11af11e6bf023a0f5e19c0362ec0aec30b5cff0445713f6704f9ec4

## 19/12 — Vendedor A sin cambiar estados; tarjeta de stock compacta con desplegables (Ly por llamada)
- panel_estado_venta rechaza a vendedor_a; en pantalla ve el estado sin botones.
- Stock rápido: tarjeta más chica; Sección y Categoría como desplegables (excepción pedida por Ly solo acá).
- sha256 worker.js: 2c440d1f24b5bc402b287d3e582bbfbc5b1951dd42e055e98a942200893bc6b9

## 19/12 tarde: cinco pantallas del Administrador
- Menú del Administrador y Total: Etiquetas (de Vercel), Mostrador (caja con PIN, del tablero), Depósito (del tablero), Catálogo (de Vercel) y Asistente (de Vercel, sin el chat con IA).
- Base: funciones panel_caja_*, panel_deposito_*, panel_catalogo_*, panel_asistente_datos y panel_escaner (archivo admin5.sql).
